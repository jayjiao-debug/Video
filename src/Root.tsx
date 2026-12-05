import React from "react";
import { Composition } from "remotion";
import { VasaTest, VASA_FRAMES } from "./videos/vasa/Bridge";
import { BtCannon, BT_FRAMES } from "./videos/bt/BtCannon";
import { BtOil, OIL_FRAMES } from "./videos/bt/BtOil";
import { FriendsFilm } from "./videos/friends/Film";
import { GroupFilm, GROUP_FRAMES } from "./videos/group/Film";
import { ArthurFilm, ARTHUR_FRAMES } from "./videos/arthur/Film";
import { HongmenFilm, HONGMEN_FRAMES } from "./videos/hongmen/Film";
import { WanbiFilm, WANBI_FRAMES } from "./videos/wanbi/Film";
import { QinFilm, QIN_FRAMES } from "./videos/qin/Film";
import { SuFilm, SU_FRAMES } from "./videos/su/Film";
import { LibaiFilm, LIBAI_FRAMES } from "./videos/libai/Film";
import { NewtonFilm, NEWTON_FRAMES } from "./videos/newton/Film";
import { DayTemplateFilm, DAY_TEMPLATE_FRAMES } from "./videos/day_template/Film";
import { ThanksFilm, THANKS_FRAMES } from "./videos/thanks/Film";
import { RomeoFilm, ROMEO_FRAMES } from "./videos/romeo/Film";
import { SihangFilm, SIHANG_FRAMES } from "./videos/sihang/Film";
import { YuelaoFilm, YUELAO_FRAMES } from "./videos/yuelao/Film";
import { MonroeFilm, MONROE_FRAMES } from "./videos/monroe/Film";
export const Root: React.FC = () => <>
  <Composition id="BtCannon" component={BtCannon} durationInFrames={BT_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="BtOil" component={BtOil} durationInFrames={OIL_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="VasaTest" component={VasaTest} durationInFrames={VASA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="FriendsFilm" component={FriendsFilm} durationInFrames={2286} fps={30} width={1080} height={1920} />
  <Composition id="GroupFilm" component={GroupFilm} durationInFrames={GROUP_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ArthurFilm" component={ArthurFilm} durationInFrames={ARTHUR_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HongmenFilm" component={HongmenFilm} durationInFrames={HONGMEN_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="WanbiFilm" component={WanbiFilm} durationInFrames={WANBI_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="QinFilm" component={QinFilm} durationInFrames={QIN_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="SuFilm" component={SuFilm} durationInFrames={SU_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="LibaiFilm" component={LibaiFilm} durationInFrames={LIBAI_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="NewtonFilm" component={NewtonFilm} durationInFrames={NEWTON_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="RomeoFilm" component={RomeoFilm} durationInFrames={ROMEO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="SihangFilm" component={SihangFilm} durationInFrames={SIHANG_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="YuelaoFilm" component={YuelaoFilm} durationInFrames={YUELAO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="MonroeFilm" component={MonroeFilm} durationInFrames={MONROE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ThanksFilm" component={ThanksFilm} durationInFrames={THANKS_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="DayTemplate" component={DayTemplateFilm} durationInFrames={DAY_TEMPLATE_FRAMES} fps={30} width={1080} height={1920} />
</>;
