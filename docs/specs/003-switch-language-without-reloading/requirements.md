# Requirements Document

## Introduction

This document defines the requirements for switching multi-language support (Spanish and English) wothout reloading the page. The goal is to allow visitors to switch between Spanish and English while preserving the page position isntead of reloading page and moving to the top.

## Glossary

- **Site**: The Alberto Fortes portfolio website built with Next.js App Router
- **Header**: The fixed navigation bar component rendered at the top of the viewport.
- **Locale**: A language identifier representing a supported language (e.g., "es" for Spanish, "en" for English)
- **Default_Locale**: The Spanish locale ("es"), used when no locale is explicitly selected
- **Language_Switcher**: A UI control that allows the user to change the active locale
- **Translation_File**: A structured file (JSON) containing all translatable strings for a given locale
- **Router**: The Next.js App Router responsible for URL-based navigation and locale resolution

## Requirements

### Requirement 1: Swicth from a language to other without reloading page

**User Story:** As a visitor, I see in the URL the active language, and also a sticky header in which I can change the language. I want to swicth to a language without reloading page and I can continue reading in the same page position.

#### Acceptance Criteria

1. THE page has already a language switcher logic and a proxy.ts
3. Without changing the UI of the language switcher we want to change partially the logic so instead of reloading the page, the languages change in the same positon than the page was.
4. WHEN a visitor clicks on the language switcher, the page swicth from a language to otehr without reloading the page

