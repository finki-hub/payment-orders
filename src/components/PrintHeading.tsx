type PrintHeadingProps = { subtitle: string; title: string };

// "Уплатница за …" above the form, outside its frame.
export const PrintHeading = ({ subtitle, title }: PrintHeadingProps) => (
  <div className="mb-[2.5mm] text-black">
    <p className="text-[18pt] leading-tight font-bold">{title}</p>
    <p className="mt-[1mm] text-[9pt] leading-tight text-neutral-600">
      {subtitle}
    </p>
  </div>
);
