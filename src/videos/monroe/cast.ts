// THE FILM'S OWN FIGURES on top of the sets thread's cast (people.ts is theirs: read only). A figure here is one of
// theirs with one thing changed.
import { HER_COAT_MM, HER_SHADES_IN_HAND, type Person } from "./people";
import { iconEyes } from "./acc/icon";
import { heldShades } from "./acc/iconic";

/** "Marilyn" in the coat with her right eye winking (people.ts has the wink only on the gowns): the same figure with
 *  the eyes accessory swapped for its wink */
export const HER_COAT_MM_WINK = { ...HER_COAT_MM, name: "herCoatMMWink", acc: () => HER_COAT_MM.acc!().map((a) => (a.name === "iconEyes" ? iconEyes({ wink: 1 }) : a)) } as Person;
/** the plain woman with her glasses in her RIGHT fist (people.ts holds them in the left: on the train her left hand is
 *  on the strap) */
export const HER_SHADES_RIGHT = { ...HER_SHADES_IN_HAND, name: "herShadesRight", acc: () => HER_SHADES_IN_HAND.acc!().map((a) => (a.name === "heldShades" ? heldShades({ hand: 0, style: "round" }) : a)) } as Person;
export const OWN: Record<string, Person> = { herCoatMMWink: HER_COAT_MM_WINK, herShadesRight: HER_SHADES_RIGHT };
