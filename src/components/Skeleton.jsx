const block = "animate-pulse rounded-[1.25rem] border border-line bg-white/10";

export default function Skeleton({ message }) {
  return (
    <div aria-busy="true" className="pt-12 sm:pt-16">
      <p className="text-ink2">{message}</p>
      <div className="mt-6 h-24 w-64 animate-pulse rounded-2xl bg-white/10" />
      <div className="mt-10 flex flex-col gap-4">
        <div className={block + " h-64"} />
        <div className="grid gap-4 lg:grid-cols-[24rem_minmax(0,1fr)]">
          <div className={block + " h-[26rem]"} />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{[...Array(6)].map((_, i) => <div key={i} className={block + " h-36"} />)}</div>
        </div>
      </div>
    </div>
  );
}
