import { Reveal } from '../ui/Reveal'
import { Eyebrow, Section } from '../ui/Section'

/**
 * Who is behind the work. Two columns rather than the spec-sheet header the
 * other sections use, because this is the one place on the page where a person
 * sits beside the claim — statement on the left, the portrait mounted on a
 * plate on the right, stacked on narrow screens with the copy first.
 *
 * The plate borrows the site's own vocabulary: corner brackets, a hairline
 * around the image, and a caption row read as a datasheet. No avatar circle,
 * no "meet the founder".
 */
export function About() {
  return (
    <Section id="about" className="bg-mist">
      <div className="shell grid gap-14 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:col-span-6">
          <Reveal>
            <Eyebrow>About</Eyebrow>
            <h2 id="about-title" className="display-lg mt-6 max-w-[24ch] text-ink">
              Built by an engineer who likes solving messy problems.
            </h2>
          </Reveal>

          <Reveal delay={90}>
            <p className="lede mt-6 max-w-[54ch]">
              BRONAXIS is an independent technology studio focused on AI automation, software
              development, and practical digital systems. I build systems that connect tools, reduce
              repetitive work, and turn manual processes into something reliable and repeatable.
            </p>
            <p className="mt-5 max-w-[54ch] text-[0.9375rem] leading-[1.62] text-slate">
          I’m Bivanjit Paul, the founder and developer behind BRONAXIS. I build software, AI automations, integrations, and digital systems that turn repetitive work into reliable workflows. I approach every project by first understanding how the process actually works, where time and effort are being lost, and what can be improved. From there, I design and build practical systems that reduce manual work, connect the tools a business already uses, and make everyday operations easier to manage.
            </p>
          </Reveal>
        </div>

        <Reveal delay={80} className="lg:col-span-5 lg:col-start-8">
          {/* Capped until the two-column layout takes over: a portrait at full
              tablet width stops being a portrait and becomes a billboard. */}
          <figure className="frame lift mx-auto max-w-[21rem] bg-paper p-3 sm:p-4 lg:max-w-none">
            <img
              src="/images/bivanjit-paul.jpg"
              alt="Bivanjit Paul — founder and developer behind BRONAXIS"
              width={640}
              height={800}
              loading="lazy"
              decoding="async"
              className="block aspect-4/5 w-full rounded-[2px] border border-rule object-cover"
            />
            <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5 border-t border-rule pt-4">
              <p className="label text-ink">Bivanjit Paul</p>
              <p className="label text-muted">Founder / Developer</p>
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </Section>
  )
}
