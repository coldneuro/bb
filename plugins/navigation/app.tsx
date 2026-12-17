import { LanguageContext } from "./app/language.js";
import {
  definePluginApp,
  type ExperimentalSidebarNavigationProps,
} from "@get-bb/plugin-sdk/app";
import { Rail, RailNewThreadButton } from "./app/Rail.js";
import { TopList } from "./app/TopList.js";

export default definePluginApp((app) => {
  app.slots.experimental_sidebarNavigation({
    id: "rail",
    title: "Rail",
    description: "Icons on the left edge",
    placement: "rail",
    component: ({
      experimental_language,
    }: ExperimentalSidebarNavigationProps) => (
      <LanguageContext.Provider value={experimental_language ?? "en"}>
        <Rail />
      </LanguageContext.Provider>
    ),
    headerComponent: RailNewThreadButton,
  });
  app.slots.experimental_sidebarNavigation({
    id: "top-list",
    title: "Top list",
    description: "Labeled rows above the thread list",
    placement: "list",
    component: ({
      experimental_language,
      ...props
    }: ExperimentalSidebarNavigationProps) => (
      <LanguageContext.Provider value={experimental_language ?? "en"}>
        <TopList {...props} />
      </LanguageContext.Provider>
    ),
  });
});
