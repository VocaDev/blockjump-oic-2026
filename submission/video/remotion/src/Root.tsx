import { Composition } from "remotion";
import { Final } from "./Final";
import { FPS, TOTAL } from "./scenes";
export const Root = () => <Composition id="Final" component={Final} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />;
