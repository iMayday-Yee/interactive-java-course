import type { CSSProperties } from 'react'

export type ChapterPalette = {
  accent: string
  accent2: string
  accent3: string
  soft: string
}

const JAVA_TRACK: ChapterPalette = {
  accent: '#2563EB',
  accent2: '#3B82F6',
  accent3: '#0EA5E9',
  soft: '#EFF6FF',
}

const SPRING_TRACK: ChapterPalette = {
  accent: '#059669',
  accent2: '#10B981',
  accent3: '#0D9488',
  soft: '#ECFDF5',
}

/**
 * 克制的双主线配色：
 * - 第 0~14 章（Java 1.8 核心）：沉稳钴蓝
 * - 第 15~18 章（框架底座 / Spring / Spring Boot 2.7）：清透 Spring 翠绿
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

export const RAINBOW_GRADIENT = 'linear-gradient(90deg, #2563EB 0%, #0EA5E9 55%, #059669 100%)'
