import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  serial,
} from 'drizzle-orm/pg-core'

export const people = pgTable('people', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  relation: text('relation').notNull(),
  alsoCalled: text('also_called'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const childProfile = pgTable('child_profile', {
  id: serial('id').primaryKey(),
  age: integer('age').notNull(),
  sentenceComplexity: text('sentence_complexity').notNull().default('simple'),
  sensoryNotes: jsonb('sensory_notes').$type<string[]>().notNull().default([]),
  copingStrategies: jsonb('coping_strategies').$type<string[]>().notNull().default([]),
  likes: jsonb('likes').$type<string[]>().notNull().default([]),
  heroPhotoUrl: text('hero_photo_url'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const settings = pgTable('settings', {
  id: serial('id').primaryKey(),
  defaultBusyness: text('default_busyness').notNull().default('lively'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const stories = pgTable('stories', {
  id: text('id').primaryKey(),
  shareSlug: text('share_slug').notNull().unique(),
  title: text('title').notNull(),
  eventDate: text('event_date').notNull(),
  people: jsonb('people').$type<Array<{ name: string; relation: string; alsoCalled?: string }>>().notNull().default([]),
  venue: text('venue').notNull().default(''),
  moments: jsonb('moments').$type<string[]>().notNull().default([]),
  tense: text('tense').notNull().default('future'),
  busyness: text('busyness').notNull().default('lively'),
  pastDifficulties: text('past_difficulties'),
  multiDay: boolean('multi_day').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const panels = pgTable('panels', {
  id: text('id').primaryKey(),
  storyId: text('story_id')
    .notNull()
    .references(() => stories.id, { onDelete: 'cascade' }),
  order: integer('order').notNull(),
  dayLabel: text('day_label'),
  caption: text('caption').notNull(),
  imageBlobUrl: text('image_blob_url'),
})
