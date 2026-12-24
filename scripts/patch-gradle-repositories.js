const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

const targets = [
  {
    file: "node_modules/@react-native/gradle-plugin/react-native-gradle-plugin/build.gradle.kts",
    syntax: "kotlin",
  },
  {
    file: "node_modules/react-native-keychain/android/build.gradle",
    syntax: "groovy",
  },
  {
    file: "node_modules/react-native-safe-area-context/android/build.gradle",
    syntax: "groovy",
  },
  {
    file: "node_modules/@react-native-async-storage/async-storage/android/build.gradle",
    syntax: "groovy",
  },
];

function patchRepositories(target) {
  const file = path.join(root, target.file);

  if (!fs.existsSync(file)) {
    throw new Error(`Required Gradle file not found: ${target.file}`);
  }

  let source = fs.readFileSync(file, "utf8");
  const marker = "https://maven.aliyun.com/repository/google";

  if (source.includes(marker)) {
    console.log(`Already patched: ${target.file}`);
    return;
  }

  const repositoriesPattern = /repositories\s*\{/g;
  const matches = [...source.matchAll(repositoriesPattern)];

  if (matches.length === 0) {
    throw new Error(`No repositories block found: ${target.file}`);
  }

  const mirrorBlock =
    target.syntax === "kotlin"
      ? `repositories {
  maven { url = uri("https://maven.aliyun.com/repository/google") }
  maven {
    url = uri("https://maven.aliyun.com/repository/central")
    metadataSources { mavenPom(); artifact() }
  }`
      : `repositories {
  maven { url "https://maven.aliyun.com/repository/google" }
  maven {
    url "https://maven.aliyun.com/repository/central"
    metadataSources { mavenPom(); artifact() }
  }`;

  source = source.replace(repositoriesPattern, mirrorBlock);

  fs.writeFileSync(file, source);
  console.log(`Patched: ${target.file} (${matches.length} repositories block(s))`);
}

try {
  for (const target of targets) {
    patchRepositories(target);
  }
  console.log("Gradle repository mirrors configured.");
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
