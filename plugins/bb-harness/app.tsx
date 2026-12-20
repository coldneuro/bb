import { definePluginApp, experimental_lazy } from "@get-bb/plugin-sdk/app";

const ModelSignIns = experimental_lazy(() =>
  import("./settings-section.js").then((module) => ({
    default: module.ModelSignIns,
  })),
);

export default definePluginApp((app) => {
  app.slots.settingsSection({
    id: "sign-ins",
    title: "Model sign-ins",
    description:
      "The models this agent can use. One set for the whole bb server: every thread of bb harness uses them, whoever starts it.",
    experimental_localizedText: {
      ru: {
        title: "Вход в аккаунты провайдеров",
        description:
          "Доступные агенту модели. Набор моделей общий для всех тредов bb harness на этом сервере, независимо от того, кто их запустил.",
      },
    },
    component: ModelSignIns,
  });
});
