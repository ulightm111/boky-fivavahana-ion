<template>
  <ion-app>
    <ion-router-outlet id="main-content" :animation="animationWrapper" />
  </ion-app>
</template>

<script setup lang="ts">
import {
  IonApp,
  IonRouterOutlet,
  useBackButton,
  toastController,
} from "@ionic/vue";
import { onUnmounted, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useBookStore } from "./stores/bookStore";
import { useSettingsStore } from "./stores/settingsStore";
import { App } from "@capacitor/app";
import { customAnimation } from "./router/animation";

const route = useRoute();
const settingsStore = useSettingsStore();
const bookStore = useBookStore();

const siteName = "Boky Fivavahana Anglikana";
const defaultDescription =
  "Ahitana ny Litorjia Anglikana, Salamo, Fihirana, HAA, Lalan'ny Hazo Fijaliana. Boky Fivavahana Anglikana an'ny EEM.";

const setMetaContent = (selector: string, content: string) => {
  const element = document.querySelector<HTMLMetaElement>(selector);
  element?.setAttribute("content", content);
};

const updateSeoMetadata = () => {
  const routePath = route.path;
  const bookId = Number(route.params.bookId);
  const book = Number.isFinite(bookId) ? bookStore.getBookById(bookId) : null;
  let title = siteName;
  let description = defaultDescription;
  let shouldIndex = true;

  if (routePath === "/about") {
    title = `Mombamomba | ${siteName}`;
    description =
      "Mombamomba ny app Boky Fivavahana Anglikana EEM sy ny nandrafitra azy.";
  } else if (book) {
    const data = bookStore.getBookData(book);
    const songId = Number(route.params.songId);
    const sectionName = route.params.sectionName as string | undefined;

    if (route.params.songId && Number.isFinite(songId)) {
      const song = data.find((item) => item.id === songId);
      if (song) {
        const contentTitle =
          book.name === "Salamo"
            ? `Salamo faha-${song.id}`
            : `${song.id} - ${song.title}`;
        title = `${contentTitle} | ${book.name} | ${siteName}`;
        const firstVerse = song.verses?.[0]?.lines;
        const excerpt = Array.isArray(firstVerse)
          ? firstVerse.join(" ")
          : firstVerse;
        description = [song.intro, excerpt]
          .filter(Boolean)
          .join(" | ")
          .slice(0, 300);
      }
    } else if (sectionName) {
      const section = data.find((item) => item.section === sectionName);
      const subsectionIndex = Number(route.params.subIndex);
      const subsection = section?.subsections?.[subsectionIndex]?.subsection;
      const sectionTitle = subsection || sectionName;
      title = `${sectionTitle} | ${book.name} | ${siteName}`;
      description = `${sectionTitle} — ${book.name}`;
    } else if (route.params.groupName) {
      const groupName = route.params.groupName as string;
      title = `${groupName} | ${book.name} | ${siteName}`;
      description = `Hira ${groupName} — ${book.name}`;
    } else {
      title = `${book.name} | ${siteName}`;
      description = book.description;
    }
  } else if (route.path === "/books") {
    title = `${siteName} | Litorjia, Salamo sy Fihirana`;
  } else if (
    route.path === "/search" ||
    route.path === "/favorites" ||
    route.path === "/settings"
  ) {
    shouldIndex = false;
  }

  const canonicalUrl = `${window.location.origin}${routePath}`;
  document.title = title;
  setMetaContent('meta[name="description"]', description);
  setMetaContent(
    'meta[name="robots"]',
    shouldIndex ? "index, follow" : "noindex, nofollow",
  );
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', description);
  setMetaContent('meta[property="og:url"]', canonicalUrl);
  document
    .querySelector<HTMLLinkElement>('link[rel="canonical"]')
    ?.setAttribute("href", canonicalUrl);
};

watch(
  () => [
    route.fullPath,
    bookStore.books,
    bookStore.hiraSongs,
    bookStore.haaSongs,
    bookStore.salamoPsalms,
    bookStore.litpContents,
    bookStore.litbfContents,
    bookStore.lhfContents,
  ],
  updateSeoMetadata,
  { immediate: true },
);

const animationWrapper = (baseEl: HTMLElement, opts: any) => {
  return customAnimation(baseEl, {
    ...opts,
    animationsEnabled: settingsStore.enableAnimations,
  });
};

// Android Back Button Handling
let backPressedOnce = false;
let backTimer: ReturnType<typeof setTimeout> | null = null;

useBackButton(-1, async () => {
  if (route.path === "/books") {
    if (!backPressedOnce) {
      backPressedOnce = true;
      const toast = await toastController.create({
        message: "Tsindrio ihany raha iala",
        duration: 2000,
        position: "bottom",
        positionAnchor: "footer",
      });
      await toast.present();
      backTimer = setTimeout(() => {
        backPressedOnce = false;
      }, 2000);
    } else {
      // Second press – exit the app
      if (backTimer) clearTimeout(backTimer);
      await App.exitApp();
    }
  }
});

// Clean up timer on unmount
onUnmounted(() => {
  if (backTimer) clearTimeout(backTimer);
});

onMounted(async () => {
  await settingsStore.loadSettings();
});
</script>
