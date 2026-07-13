import { useMemo } from "react";
import { Images, HardDrive } from "lucide-react";
import { CARD, BORDER, GOLD } from "../../../constants/theme";
import { estimateDataUrlKB } from "../../../utils/image";
import type { BusinessDirectoryData, NewsData, ShopData } from "../../../types";

interface MediaLibrarySectionProps {
  data: ShopData;
  businessDirectory: BusinessDirectoryData;
  news: NewsData;
}

interface MediaItem {
  url: string;
  source: string;
  kind: "image" | "video" | "audio";
}

function fmtKB(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)}MB`;
  return `${Math.round(kb)}KB`;
}

export default function MediaLibrarySection({ data, businessDirectory, news }: MediaLibrarySectionProps) {
  const items = useMemo<MediaItem[]>(() => {
    const list: MediaItem[] = [];
    const push = (url: string, source: string, kind: MediaItem["kind"] = "image") => {
      if (url && url.startsWith("data:")) list.push({ url, source, kind });
    };

    data.products.forEach((p) => {
      push(p.imgUrl, `Product: ${p.name}`);
      p.photos.forEach((url) => push(url, `Product: ${p.name}`));
    });
    data.ads.forEach((a) => {
      push(a.imgUrl, `Ad: ${a.name}`);
      a.photos.forEach((url) => push(url, `Ad: ${a.name}`));
    });
    data.places.forEach((pl) => {
      push(pl.imgUrl, `Place: ${pl.name}`);
      pl.photos.forEach((url) => push(url, `Place: ${pl.name}`));
    });
    businessDirectory.businesses.forEach((b) => {
      push(b.logoUrl, `Business: ${b.name} (logo)`);
      push(b.coverUrl, `Business: ${b.name} (cover)`);
      b.gallery.forEach((url) => push(url, `Business: ${b.name}`));
    });
    news.articles.forEach((n) => {
      push(n.featuredImage, `News: ${n.title}`);
      n.gallery.forEach((url) => push(url, `News: ${n.title}`));
    });
    data.banners.forEach((bn) => push(bn.imageUrl, `Banner: ${bn.title}`));
    push(data.theme.bgImageUrl, "Theme background");
    push(data.welcome.logoImageUrl, "Welcome screen logo");
    push(data.welcome.bgImageUrl, "Welcome screen background");
    push(data.music.url, "Background music", "audio");

    return list;
  }, [data, businessDirectory, news]);

  const totalKB = items.reduce((sum, item) => sum + estimateDataUrlKB(item.url), 0);
  const imageCount = items.filter((i) => i.kind === "image").length;
  const audioCount = items.filter((i) => i.kind === "audio").length;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 space-y-2" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
          <HardDrive size={13} aria-hidden="true" /> Storage usage
        </p>
        <p className="text-2xl font-bold text-stone-100">{fmtKB(totalKB)}</p>
        <p className="text-[11px] text-stone-500">
          {imageCount} image{imageCount !== 1 ? "s" : ""} · {audioCount} audio file{audioCount !== 1 ? "s" : ""} across the whole app
        </p>
        <p className="text-[10px] text-stone-600">
          Every photo is compressed on upload (see Owner Panel photo fields), so this stays well under typical database/browser
          storage limits even with dozens of items.
        </p>
      </div>

      <div className="rounded-2xl p-4 space-y-2" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold text-stone-400 uppercase flex items-center gap-1.5">
          <Images size={13} aria-hidden="true" /> All media ({items.length})
        </p>
        {items.length === 0 && <p className="text-[11px] text-stone-600 text-center py-4">Koi media upload nahi hui abhi tak.</p>}
        <div className="grid grid-cols-3 gap-2">
          {items.map((item, i) => (
            <div key={i} className="space-y-1">
              <div className="w-full h-16 rounded-lg overflow-hidden flex items-center justify-center" style={{ background: "#1D1A1F", border: `1px solid ${BORDER}` }}>
                {item.kind === "image" ? (
                  <img src={item.url} alt={item.source} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <span className="text-[9px] text-stone-500 px-1 text-center">Audio</span>
                )}
              </div>
              <p className="text-[9px] text-stone-500 truncate" title={item.source}>
                {item.source}
              </p>
              <p className="text-[9px]" style={{ color: GOLD }}>
                {fmtKB(estimateDataUrlKB(item.url))}
              </p>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-stone-600 pt-1">
          To remove or replace an item, edit it from its own section (Products, Ads, Directory, News, etc.) — this is a
          read-only overview of everything currently stored.
        </p>
      </div>
    </div>
  );
}
