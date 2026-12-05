<template>
  <ion-page>
    <app-header title="Mombamomba" :show-searchbar="false" />
    <ion-content :fullscreen="true">
      <div class="about-header">
        <div class="logo-container">
          <img
            src="/src/assets/icon.png"
            alt="App Icon"
            class="about-logo-img"
          />
        </div>
        <h2>Boky Fivavahana Anglikana</h2>
        <p class="motto">
          "Ary toy izany ihany koa ianareo: raha fatra-paniry ny zava-panahy,
          dia izay hampandroso ny fiangonana no tadiavo indrindra."<br />
          — I Korintiana 14 : 12
        </p>
      </div>

      <ion-card>
        <ion-card-content>
          <p class="description">
            Natao hampiasaina amin'ny litorjia sy hira anglikana raha sendra tsy
            eo ny boky.<br />
            Fananan'ny Eklesia Episkopaly Malagasy (EEM) ny boky ka tsy azo
            adika na amidy tsy misy alalana.
          </p>
        </ion-card-content>
      </ion-card>

      <ion-list-header>
        <ion-label>
          Fifandraisana raha misy fanamarihana, olana, sosokevitra...
        </ion-label>
      </ion-list-header>

      <ion-list :inset="true" id="contacts">
        <ion-item button @click="openEmail">
          <ion-icon :icon="mailOutline" slot="start" color="secondary" />
          <ion-label>
            <h3>Mailaka</h3>
            <p>tsiorymanana7@gmail.com</p>
          </ion-label>
        </ion-item>

        <ion-item button @click="openPhone">
          <ion-icon :icon="callOutline" slot="start" color="secondary" />
          <ion-label>
            <h3>Finday</h3>
            <p>+261 34 70 485 04</p>
          </ion-label>
        </ion-item>

        <ion-item button @click="openFacebook">
          <ion-icon :icon="logoFacebook" slot="start" color="secondary" />
          <ion-label>
            <h3>Facebook</h3>
            <p>Tsiory Manana</p>
          </ion-label>
        </ion-item>

        <ion-item button @click="openGithub">
          <ion-icon :icon="logoGithub" slot="start" color="secondary" />
          <ion-label>
            <h3>GitHub</h3>
            <p>ulightm111/boky-fivavahana-ion</p>
          </ion-label>
        </ion-item>
      </ion-list>

      <div class="version-section">
        <p class="version-text">
          Version: <strong>{{ currentVersion }}</strong>
        </p>
        <p v-if="!isNativePlatform" class="apk-info">
          <ion-icon :icon="logoAndroid" />Alaivo ato ny APK:
        </p>

        <div class="button-group">
          <template v-if="isNativePlatform">
            <ion-button
              v-if="!updateUrl"
              expand="block"
              color="secondary"
              fill="outline"
              shape="round"
              @click="checkForUpdate"
              :disabled="isChecking"
            >
              <ion-spinner
                v-if="isChecking"
                name="crescent"
                slot="start"
              ></ion-spinner>
              <ion-icon v-else :icon="refreshOutline" slot="start" />
              Hijerena version farany
            </ion-button>

            <ion-button
              v-else
              expand="block"
              color="success"
              shape="round"
              class="ion-margin-top"
              @click="openDownloadPage"
            >
              <ion-icon :icon="downloadOutline" slot="start" />
              Haka ny version vaovao
            </ion-button>
          </template>

          <template v-else>
            <ion-button
              expand="block"
              color="primary"
              fill="outline"
              shape="round"
              @click="openGithubRelease"
            >
              <ion-icon :icon="logoGithub" slot="start" />
              GitHub Release
            </ion-button>

            <ion-button
              expand="block"
              color="secondary"
              fill="outline"
              shape="round"
              class="ion-margin-top"
              @click="openFdroid"
            >
              <ion-icon :icon="downloadOutline" slot="start" />
              F-Droid
            </ion-button>
          </template>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonContent,
  IonCard,
  IonCardContent,
  IonButton,
  IonSpinner,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonListHeader,
  toastController,
} from "@ionic/vue";
import { ref, onMounted } from "vue";
import {
  downloadOutline,
  mailOutline,
  callOutline,
  logoFacebook,
  logoGithub,
  refreshOutline,
  logoAndroid,
} from "ionicons/icons";
import { Browser } from "@capacitor/browser";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import AppHeader from "@/components/AppHeader.vue";

const currentVersion = ref("...");
const isChecking = ref(false);
const updateUrl = ref<string | null>(null);
const isNativePlatform = Capacitor.isNativePlatform();

const GITHUB_REPO = "ulightm111/boky-fivavahana-ion";
const GITHUB_RELEASE_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;
const FDROID_URL = "https://f-droid.org/packages/com.uli.bokyfivavahana2/";

onMounted(async () => {
  try {
    if (isNativePlatform) {
      const info = await App.getInfo();
      currentVersion.value = info.version;
      return;
    }

    const response = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
    );
    if (!response.ok) throw new Error();

    const data = await response.json();
    currentVersion.value = data.tag_name || "unknown";
  } catch (e) {
    currentVersion.value = "2.7.0";
  }
});

const openEmail = () => window.open("mailto:tsiorymanana7@gmail.com");
const openPhone = () => window.open("tel:+261347048504");
const openFacebook = () =>
  Browser.open({ url: "https://www.facebook.com/tsiory.rjn" });
const openGithub = () =>
  Browser.open({ url: `https://github.com/${GITHUB_REPO}` });
const openGithubRelease = () => Browser.open({ url: GITHUB_RELEASE_URL });
const openFdroid = () => Browser.open({ url: FDROID_URL });

const checkForUpdate = async () => {
  isChecking.value = true;
  updateUrl.value = null;

  try {
    const response = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
    );
    if (!response.ok) throw new Error();

    const data = await response.json();
    const latestVersion = data.tag_name;
    const latest = latestVersion.replace(/[^0-9.]/g, "");
    const current = currentVersion.value.replace(/[^0-9.]/g, "");

    if (latest !== current) {
      updateUrl.value = data.html_url;
      showToast(`Misy version vaovao: ${latestVersion}`, "success");
    } else {
      showToast("Efa ny version farany no ampiasainao.", "dark");
    }
  } catch (error) {
    showToast("Misy olana, hamarino ny internet.", "danger");
  } finally {
    isChecking.value = false;
  }
};

const openDownloadPage = async () => {
  if (updateUrl.value) await Browser.open({ url: updateUrl.value });
};

const showToast = async (message: string, color = "dark") => {
  const toast = await toastController.create({
    message,
    duration: 3000,
    color,
    position: "top",
    positionAnchor: "contacts",
  });
  await toast.present();
};
</script>

<style scoped>
.about-header {
  text-align: center;
  padding: 10px 20px;
  background: var(--ion-background-color);
  margin-bottom: 5px;
}

.logo-container {
  width: 80px;
  height: 80px;
  background: var(--ion-background-color);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 15px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.about-logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.about-header h2 {
  margin: 0;
  font-weight: 800;
  color: var(--ion-text-color);
}

.motto {
  font-family: "Charis SIL Italic";
  color: var(--ion-color-medium);
  margin-top: 5px;
}

.description {
  line-height: 1.5;
  text-align: center;
  margin: 0;
  color: var(--ion-text-color);
}

#contacts {
  margin-block: 8px;
}

.version-section {
  padding: 10px;
  text-align: center;
}

.version-text {
  font-size: 0.85em;
  color: var(--ion-color-medium);
  margin-bottom: 15px;
}

.apk-info {
  margin: 0;
  font-size: 1em;
  color: var(--ion-text-color);
}

.apk-info ion-icon {
  width: 20px;
  height: 20px;
  vertical-align: middle;
  margin-right: 5px;
}

.button-group {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  max-width: 360px;
  margin: 0 auto;
}

.button-group ion-button {
  flex: 1 1 140px;
}

.about-header,
ion-card,
ion-list-header,
.version-section {
  max-width: var(--content-max-width);
  margin-inline: var(--content-margin-inline);
}
</style>
