import "./diagram.css";

/** One call in the diagram: the step's name and its contract call, both read from the landing content. */
export interface DiagramStep {
  title: string;
  call: string;
}

/**
 * The three calls drawn as a flow (spec section 8.2, content rule 8: original imagery such as a diagram of
 * the three calls). Each station is a metal disc on a ruled rail, with the step's name and its call; the
 * rail's arrows give the order, so the diagram adds no words or numbers of its own.
 */
export function CallsDiagram({ steps }: { steps: readonly DiagramStep[] }) {
  return (
    <figure className="diagram" aria-label={steps.map((step) => `${step.title}: ${step.call}`).join(", then ")}>
      <ol className="diagram__rail">
        {steps.map((step) => (
          <li className="diagram__station" key={step.call}>
            <span className="diagram__disc" aria-hidden="true" />
            <span className="diagram__title">{step.title}</span>
            <code className="diagram__call">{step.call}</code>
          </li>
        ))}
      </ol>
    </figure>
  );
}
