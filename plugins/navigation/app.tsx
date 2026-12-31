import { Shell } from "@get-bb/plugin";
import { definePlugin } from "@get-bb/plugin/app";
import { Rail, RailNewThreadButton } from "./app/Rail.js";
import { TopList } from "./app/TopList.js";
import { LanguageContext } from "./app/language.js";

function localizedNavigation(Component: typeof Rail | typeof TopList) {
  return function LocalizedNavigation(
    props: Parameters<typeof TopList>[0] & { experimental_language?: string },
  ) {
    return (
      <LanguageContext.Provider value={props.experimental_language ?? "en"}>
        <Component {...props} />
      </LanguageContext.Provider>
    );
  };
}

export default definePlugin({
  inject: [Shell],
  apply(ctx) {
    ctx.shell.sidebarNavigation.add({
      id: "rail",
      title: "Rail",
      description: "Icons on the left edge",
      placement: "rail",
      component: localizedNavigation(Rail),
      headerComponent: RailNewThreadButton,
    });
    ctx.shell.sidebarNavigation.add({
      id: "top-list",
      title: "Top list",
      description: "Labeled rows above the thread list",
      placement: "list",
      component: localizedNavigation(TopList),
    });
  },
});
