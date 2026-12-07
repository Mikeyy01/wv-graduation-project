import { Captions, Crop, Scissors } from "lucide-react";
import { videoExamples } from "./videoData";
import { HorizontalPipeline } from "./HorizontalPipeline";
import { BrandWaves } from "./BrandWaves";
import "./case-redistribution.css";
export function CaseRedistribution({ slug }: { slug: string }) {
  const example = videoExamples.find((item) => item.slug === slug);
  if (!example) return null;
  const tools = [Crop, Captions, Scissors];
  return (
    <section
      className="case-redistribution brand-surface"
      id="inside-the-edit"
      aria-labelledby="case-edit-title"
    >
      <BrandWaves className="brand-waves--edge" />
      <div className="wrap">
        <div className="case-edit-intro">
          <h2 id="case-edit-title">
            One video.
            <br />
            <span>Made for more.</span>
          </h2>
          <p>
            Follow {example.creator}’s original footage through our team and
            into different platform formats.
          </p>
        </div>
        <HorizontalPipeline example={example} large />
        <div className="case-edit-notes">
          <h3>Look closer at the edit.</h3>
          <ul>
            {example.changes.map((change, index) => {
              const Icon = tools[index];
              return (
                <li key={change}>
                  <Icon size={20} aria-hidden="true" />
                  <p>{change}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
