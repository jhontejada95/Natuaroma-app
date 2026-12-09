import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ExpertSection } from '@/components/ExpertSection'
import { buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Nuestra historia botánica desde 1991 en Salento | Natuaroma',
  description:
    'Conoce la historia de Natuaroma: más de 30 años destilando aceites esenciales al vapor en Salento, Quindío, con registro Negocios Verdes CRQ.',
  path: '/nosotros',
  image: {
    url: '/images/nosotros-familia-casa.webp',
    width: 1200,
    height: 630,
    alt: 'La familia Natuaroma en la finca San Pedro en Salento, Quindío',
  },
})

const chapters = [
  { eyebrow: 'Quiénes somos', title: 'Herbolaria quindiana con más de 30 años de historia.', paragraphs: [
    'Natuaroma es una empresa quindiana dedicada a los aceites esenciales y sus derivados. Desde la Finca San Pedro, en la vereda San Juan de Salento, exploramos las posibilidades aromáticas de las plantas y creamos productos para el hogar y el cuidado cotidiano.',
    'Nos guía una idea sencilla: acercar el carácter de las plantas a momentos reales de la vida diaria, con aromas que invitan a habitar los espacios de otra manera. Cada referencia nace de la observación, la curiosidad y el trabajo cuidadoso con los ingredientes.',
  ] },
  { eyebrow: 'Nuestra historia', title: 'De una pequeña cocina a una colección propia.', paragraphs: [
    'Natuaroma nació en 1991. La historia comenzó elaborando aceites esenciales en una pequeña cocina. Con el tiempo, ese primer oficio abrió camino a nuevos aromas, formatos y formas de compartir lo que ofrece nuestro entorno.',
    'Más de 30 años después, seguimos atentos a lo que distingue a cada planta. La experiencia acumulada convive con la investigación y el desarrollo de nuevos productos inspirados en la biodiversidad nativa.',
  ] },
  { eyebrow: 'Nuestro origen', title: 'Salento, Quindío: el paisaje que nos inspira.', paragraphs: [
    'Nuestra sede está en la Finca San Pedro, vereda San Juan, municipio de Salento, cerca de Armenia. Aquí el paisaje de montaña, los jardines y la diversidad vegetal forman parte de la vida cotidiana.',
    'Ese origen no es un decorado. Nos recuerda de dónde vienen nuestras preguntas y por qué buscamos conocer mejor los aromas, las texturas y las posibilidades de las plantas de nuestro territorio.',
  ] },
  { eyebrow: 'Nuestro proceso artesanal', title: 'Atención a cada decisión.', paragraphs: [
    'Elaborar un producto implica elegir su perfil aromático, pensar cómo se usará y cuidar su presentación. La destilación por arrastre de vapor forma parte de nuestro trabajo con aceites esenciales e hidrolatos. Buscamos conservar el carácter de la planta en cada referencia.',
    'Compartimos en las fichas la información disponible sobre ingredientes y uso. Cuando un detalle técnico requiere confirmación, preferimos indicarlo con claridad antes que prometer más de lo que podemos documentar.',
  ] },
  { eyebrow: 'Biodiversidad', title: 'Conocer para cuidar.', paragraphs: [
    'La biodiversidad nativa inspira nuestra investigación y el desarrollo de nuevos productos. Reconocemos también el conocimiento de las comunidades que han convivido con estas plantas durante generaciones y el trabajo de productores campesinos de la región.',
    'Reintegramos la biomasa vegetal residual al suelo. Desde 2017, Natuaroma figura en el listado oficial de Negocios Verdes de la CRQ y MinAmbiente, en el sector de agroindustria sostenible. Seguimos documentando nuestras decisiones para comunicar con claridad cómo cuidamos la base natural.',
  ] },
]

export default function NosotrosPage() {
  return <main className="storefront nat-about overflow-x-hidden bg-background text-on-surface">
    <section className="grid min-h-[68vh] lg:grid-cols-2">
      <div className="store-hero flex flex-col justify-center px-6 py-20 text-white sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <p className="text-sm text-[#d7e3d7]">Natuaroma · Nuestra historia</p>
        <h1 className="mt-8 font-display text-[clamp(3.4rem,7vw,7rem)] leading-[1.04] tracking-[-.035em]">Nacimos entre <em>plantas y montañas.</em></h1>
        <p className="mt-8 max-w-xl text-lg leading-8 text-[#e3ede2]">Más de 30 años explorando aromas y creando productos desde Salento, Quindío.</p>
      </div>
      <figure className="m-0 flex flex-col bg-[#e9ece3]">
        <div className="store-editorial-image relative min-h-[340px] flex-1 bg-[#d9e1d3] lg:min-h-[480px]">
          <Image
            src="/images/nosotros-familia-casa.webp"
            alt="La familia en la finca de Salento, donde empieza cada destilado"
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center"
          />
        </div>
        <figcaption className="border-t border-outline-variant/60 bg-[#f5f1e9] px-6 py-3.5 text-xs tracking-[0.02em] text-on-surface-variant sm:px-8">
          La familia en la finca de Salento, donde empieza cada destilado.
        </figcaption>
      </figure>
    </section>
    <section className="nat-about-facts" aria-label="Nuestra historia en cuatro datos"><div><strong>1991</strong><span>El comienzo en una cocina</span></div><div><strong>1 finca</strong><span>San Pedro, en Salento</span></div><div><strong>Vapor</strong><span>La planta se destila sin solventes</span></div><div><strong>2017</strong><span>Registro Negocios Verdes CRQ</span></div></section>
    <section className="nat-about-process" aria-labelledby="about-process-title"><div><p className="text-sm">Un recorrido por nuestro oficio</p><h2 id="about-process-title">Del origen <em>al frasco.</em></h2></div><div>{[
      ['La primera cocina', 'En 1991 empezó la exploración de las plantas aromáticas, con un oficio que se fue afinando con los años.'],
      ['El alambique', 'El vapor atraviesa la planta y permite separar el aceite esencial y el hidrolato.'],
      ['De vuelta a la tierra', 'Después de la destilación, la biomasa vegetal residual vuelve al suelo.'],
    ].map(([title, copy]) => <article key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
    <div className="mx-auto max-w-[1350px] px-6 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
      {chapters.map((chapter, index) => <section key={chapter.eyebrow} className="grid gap-8 border-b border-outline-variant py-16 lg:grid-cols-[.8fr_1.2fr] lg:gap-20 lg:py-24">
        <div><p className="text-sm text-on-surface-variant">{chapter.eyebrow}</p><h2 className="mt-4 font-display text-[clamp(2.5rem,4vw,4.6rem)] leading-[1.08] text-primary">{chapter.title}</h2></div>
        <div className="space-y-6 text-lg leading-8 text-on-surface-variant">{chapter.paragraphs.map(p => <p key={p}>{p}</p>)}{index === 2 && <p className="font-display text-2xl italic text-primary">De este territorio viene nuestra manera de mirar.</p>}</div>
      </section>)}
    </div>
    <ExpertSection />
    <section className="bg-surface-container-low px-6 py-20 sm:px-12 lg:py-28"><div className="mx-auto max-w-[1200px] border-t border-primary pt-8"><p className="text-sm text-on-surface-variant">Reportajes y prensa</p><h2 className="mt-4 font-display text-4xl text-primary sm:text-5xl">Una historia para <em>seguir contando.</em></h2><p className="mt-5 max-w-2xl leading-8 text-on-surface-variant">Conoce las fuentes que han documentado nuestro oficio y nuestra presencia en el Quindío.</p><div className="mt-9 grid gap-4 md:grid-cols-2">{[
      { source: 'MinAmbiente · Negocios Verdes', title: 'Perfil oficial de Natuaroma', href: 'https://www.datos.gov.co/Ambiente-y-Desarrollo-Sostenible/Listado-de-Negocios-Verdes/v29b-znjj' },
      { source: 'ALUNA News · 2020', title: 'Entrevista a Álvaro Serna sobre aceites esenciales', href: 'https://aluna.news/salud/2020/aceites-esenciales-una-opcion-para-tratar-enfermedades-sin-perjudicar-al-medio-ambiente/' },
      { source: 'Cámara de Comercio de Armenia · 2025', title: 'Natuaroma en AgroExpo', href: 'https://camaraarmenia.org.co/el-quindio-presente-en-agroexpo-2025-marcas-locales-representan-al-departamento-en-una-de-las-ferias-mas-importantes-del-pais/' },
      { source: 'UTP · Mercado Agroecológico', title: 'Perfil de producción agroecológica', href: 'https://mercado-agroecologico.utp.edu.co/producto-categoria/categorias/agroecologicos-transformados/natuaroma/' },
    ].map(item => <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer" className="block rounded-2xl border border-outline-variant bg-background p-6 transition-colors hover:bg-[#e3ebdf] focus-visible:outline-2 focus-visible:outline-primary"><span className="text-xs text-on-surface-variant">{item.source}</span><span className="mt-3 block font-display text-2xl text-primary">{item.title} ↗</span></a>)}</div></div></section>
    <section className="bg-primary px-6 py-20 text-center text-white sm:px-12"><h2 className="font-display text-4xl sm:text-5xl">Lleva un aroma <em>a tu espacio.</em></h2><p className="mx-auto mt-5 max-w-xl leading-7 text-[#e3ede2]">Explora la colección y elige a tu ritmo.</p><Link href="/tienda" className="store-button mt-8 inline-flex min-h-12 items-center bg-white px-6 py-3 font-semibold text-primary">Conocer la colección</Link></section>
  </main>
}
