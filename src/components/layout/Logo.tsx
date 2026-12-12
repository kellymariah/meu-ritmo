export function Logo() {
  return (
    <a href="#/" className="inline-flex items-center gap-2.5 rounded-lg">
      <img
        src={`${import.meta.env.BASE_URL}icons/favicon.svg`}
        alt=""
        className="size-8"
        width={32}
        height={32}
      />
      <span className="font-serif text-xl font-semibold text-texto">Meu Ritmo</span>
    </a>
  )
}
