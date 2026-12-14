"use client";

import { useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Autoplay, Keyboard, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Icon } from "./Icon";

type Props = {
  slides: React.ReactNode[];
  dir: "rtl" | "ltr";
  labels: { prev: string; next: string };
  /** slides per view at [mobile, tablet, desktop] */
  perView?: [number, number, number];
  autoplay?: boolean;
};

/** Swiper carousel with custom gold controls; slides are server-rendered and passed in. */
export function Carousel({ slides, dir, labels, perView = [1.15, 2.2, 4], autoplay = false }: Props) {
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const sync = (s: SwiperType) => setEdge({ start: s.isBeginning, end: s.isEnd });

  return (
    <div dir={dir}>
      <Swiper
        key={dir}
        dir={dir}
        modules={[A11y, Keyboard, Pagination, Autoplay]}
        onSwiper={(s) => { setSwiper(s); sync(s); }}
        onSlideChange={sync}
        onResize={sync}
        keyboard={{ enabled: true }}
        pagination={{ clickable: true }}
        autoplay={autoplay ? { delay: 5000, disableOnInteraction: true, pauseOnMouseEnter: true } : false}
        spaceBetween={20}
        slidesPerView={perView[0]}
        breakpoints={{ 768: { slidesPerView: perView[1], spaceBetween: 24 }, 1280: { slidesPerView: perView[2], spaceBetween: 24 } }}
        a11y={{ prevSlideMessage: labels.prev, nextSlideMessage: labels.next }}
        className="!pb-14"
      >
        {slides.map((s, i) => <SwiperSlide key={i} className="!h-auto">{s}</SwiperSlide>)}
      </Swiper>
      <div className="mt-2 flex justify-end gap-3">
        {[
          { label: labels.prev, onClick: () => swiper?.slidePrev(), disabled: edge.start, flip: true },
          { label: labels.next, onClick: () => swiper?.slideNext(), disabled: edge.end, flip: false },
        ].map((b) => (
          <button key={b.label} type="button" onClick={b.onClick} disabled={b.disabled} aria-label={b.label}
            className="flex h-12 w-12 items-center justify-center border border-line text-foreground transition duration-500 hover:border-gold-400 hover:bg-gold-400 hover:text-navy-950 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-foreground">
            <Icon name="arrow" className={b.flip ? "h-5 w-5 rotate-180 rtl:rotate-0" : "h-5 w-5 rtl:rotate-180"} />
          </button>
        ))}
      </div>
    </div>
  );
}
