interface Props {
  eyebrow: string
  titleA: string
  titleB?: string
  desc?: string
  id?: string
}

export function SectionHead({ eyebrow, titleA, titleB, desc, id }: Props) {
  return (
    <div className="section-head" data-reveal>
      <div className="eyebrow">
        <span className="eyebrow__bar" aria-hidden="true" />
        <span className="mono">{eyebrow}</span>
      </div>
      <h2 className="section-head__title" id={id}>
        <span>{titleA}</span>
        {titleB && <span className="is-muted">{titleB}</span>}
      </h2>
      {desc && <p className="section-head__desc">{desc}</p>}
    </div>
  )
}
