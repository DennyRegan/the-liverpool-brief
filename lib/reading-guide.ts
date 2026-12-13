export function passages(blocks: { heading: boolean; text: string }[]) {
  const total = blocks.reduce((n, b) => n + b.text.split(/\s+/).length, 0);
  let words = 0;
  const headings = blocks.filter((b) => b.heading).length;
  const steps = Math.max(300, Math.ceil(total / 6));
  let next = 0;
  return blocks.flatMap(({ heading, text }, i) => {
    const start = words;
    words += text.split(/\s+/).length;
    if (
      !text ||
      (!heading &&
        i !== 0 &&
        (headings >= 3 || start < next || total - start < 100))
    )
      return [];
    next = start + steps;
    return [
      {
        i,
        label:
          text.length > 85
            ? text.slice(0, 85).replace(/\s+\S*$/, "") + "…"
            : text,
        heading,
      },
    ];
  });
}
