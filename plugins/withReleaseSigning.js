/**
 * Signiert Release-APKs mit dem eigenen Schlüssel der App.
 *
 * Der Schlüssel liegt NICHT im Repo, sondern standardmäßig unter
 *   ~/.sprechhilfe/keystore.properties  (+ sprechhilfe-release.keystore)
 * oder unter dem Pfad aus der Umgebungsvariable SPRECHHILFE_KEYSTORE_PROPERTIES.
 * Fehlt die Datei, wird wie bisher mit dem Test-Schlüssel signiert (nur zum Ausprobieren:
 * solche APKs lassen sich nicht über eine mit dem echten Schlüssel signierte Version installieren).
 *
 * Außerdem: nur ARM-Code in die APK (echte Tablets und der Emulator auf Apple-Mac), das halbiert die Größe.
 */
const { withAppBuildGradle, withGradleProperties } = require('expo/config-plugins');

const HEADER = `// [sprechhilfe-signing]
def sprechhilfeKeystoreProps = new Properties()
def sprechhilfeKeystoreFile = file(System.getenv('SPRECHHILFE_KEYSTORE_PROPERTIES') ?: "\${System.getProperty('user.home')}/.sprechhilfe/keystore.properties")
if (sprechhilfeKeystoreFile.exists()) { sprechhilfeKeystoreFile.withInputStream { sprechhilfeKeystoreProps.load(it) } }
`;

const RELEASE_CONFIG = `
        release {
            if (sprechhilfeKeystoreFile.exists()) {
                storeFile file(sprechhilfeKeystoreProps['storeFile'])
                storePassword sprechhilfeKeystoreProps['storePassword']
                keyAlias sprechhilfeKeystoreProps['keyAlias']
                keyPassword sprechhilfeKeystoreProps['keyPassword']
            }
        }`;

function withSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let g = cfg.modResults.contents;
    if (g.includes('[sprechhilfe-signing]')) return cfg;
    g = g.replace(/\nandroid \{/, `\n${HEADER}\nandroid {`);
    g = g.replace(/(signingConfigs \{[\s\S]*?keyPassword 'android'\n\s*\})/, `$1${RELEASE_CONFIG}`);
    g = g.replace(
      /(release \{\n(?:\s*\/\/[^\n]*\n)*\s*)signingConfig signingConfigs\.debug/,
      '$1signingConfig sprechhilfeKeystoreFile.exists() ? signingConfigs.release : signingConfigs.debug',
    );
    if (!g.includes('signingConfigs.release : signingConfigs.debug')) {
      throw new Error('[withReleaseSigning] build.gradle hat ein unerwartetes Format – Signatur nicht eingetragen.');
    }
    cfg.modResults.contents = g;
    return cfg;
  });
}

function withArmOnly(config) {
  return withGradleProperties(config, (cfg) => {
    const props = cfg.modResults.filter((p) => !(p.type === 'property' && p.key === 'reactNativeArchitectures'));
    props.push({ type: 'property', key: 'reactNativeArchitectures', value: 'armeabi-v7a,arm64-v8a' });
    cfg.modResults = props;
    return cfg;
  });
}

module.exports = (config) => withArmOnly(withSigning(config));
