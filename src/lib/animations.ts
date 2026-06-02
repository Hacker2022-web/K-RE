import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const fadeInUp = (element: string | Element, delay: number = 0) => {
  return gsap.from(element, {
    y: 60,
    opacity: 0,
    duration: 1,
    delay,
    ease: "power3.out",
  });
};

export const fadeInLeft = (element: string | Element, delay: number = 0) => {
  return gsap.from(element, {
    x: -80,
    opacity: 0,
    duration: 1,
    delay,
    ease: "power3.out",
  });
};

export const fadeInRight = (element: string | Element, delay: number = 0) => {
  return gsap.from(element, {
    x: 80,
    opacity: 0,
    duration: 1,
    delay,
    ease: "power3.out",
  });
};

export const scaleIn = (element: string | Element, delay: number = 0) => {
  return gsap.from(element, {
    scale: 0.8,
    opacity: 0,
    duration: 1,
    delay,
    ease: "power3.out",
  });
};

export const blurReveal = (element: string | Element, delay: number = 0) => {
  return gsap.from(element, {
    filter: "blur(20px)",
    opacity: 0,
    duration: 1.2,
    delay,
    ease: "power2.out",
  });
};

export const staggerCards = (
  elements: string | Element[],
  staggerAmount: number = 0.1,
  fromVars: gsap.TweenVars = { y: 40, opacity: 0 }
) => {
  return gsap.from(elements, {
    ...fromVars,
    duration: 0.8,
    stagger: staggerAmount,
    ease: "power3.out",
  });
};

export const createScrollTrigger = (
  trigger: string | Element,
  animation: gsap.core.Timeline | gsap.core.Tween,
  options?: Partial<ScrollTrigger.Vars>
) => {
  return ScrollTrigger.create({
    trigger,
    start: "top 80%",
    end: "bottom 20%",
    ...options,
    animation,
  });
};

export const horizontalScroll = (
  container: string | Element,
  panels: string | Element[],
  options?: Partial<ScrollTrigger.Vars>
) => {
  return gsap.to(panels, {
    xPercent: -100 * (Array.isArray(panels) ? panels.length - 1 : 0),
    ease: "none",
    scrollTrigger: {
      trigger: container,
      pin: true,
      scrub: 1,
      end: () => `+=${window.innerWidth}`,
      ...options,
    },
  });
};

export const revealText = (element: string | Element, delay: number = 0) => {
  return gsap.fromTo(
    element,
    {
      y: "100%",
    },
    {
      y: "0%",
      duration: 1,
      delay,
      ease: "power4.out",
    }
  );
};

export const wordReveal = (element: string | Element, delay: number = 0) => {
  return gsap.from(element, {
    y: 80,
    rotateX: -90,
    opacity: 0,
    duration: 1,
    delay,
    ease: "power2.out",
    stagger: 0.04,
  });
};
