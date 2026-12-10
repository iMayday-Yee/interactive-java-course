import type { CSSProperties } from 'react'

export type ChapterPalette = {
  accent: string
  accent2: string
  accent3: string
  soft: string
}

const JAVA_TRACK: ChapterPalette = {
  accent: '#23405C',
  accent2: '#182E44',
  accent3: '#355C7D',
  soft: '#E8EFF5',
}

const SPRING_TRACK: ChapterPalette = {
  accent: '#1F6F54',
  accent2: '#16533E',
  accent3: '#2E8B6C',
  soft: '#E6F2EC',
}

/**
 * 暖纸编辑部双主线配色：
 * - 第 0~14 章（Java 1.8 核心）：沉稳黛蓝（Indigo Ink）
 * - 第 15~18 章（框架底座 / Spring / Spring Boot 2.7）：深松绿（Pine Green）
 */
export function chapterPalette(number: number): ChapterPalette {
  return number >= 15 ? SPRING_TRACK : JAVA_TRACK
}

/** 把章节色注入为 CSS 变量，供目录和课堂抬头共享。 */
export function chapterStyle(number: number): CSSProperties {
  const palette = chapterPalette(number)
  return {
    '--chapter-accent': palette.accent,
    '--chapter-accent-2': palette.accent2,
    '--chapter-accent-3': palette.accent3,
    '--chapter-accent-soft': palette.soft,
  } as CSSProperties
}

export const RAINBOW_GRADIENT = 'linear-gradient(90deg, #23405C 0%, #355C7D 52%, #1F6F54 100%)'
