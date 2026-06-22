-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

-- Students Table
CREATE TABLE public.students (
  roll_no character varying NOT NULL,
  name character varying NOT NULL,
  email character varying UNIQUE,
  branch character varying NOT NULL,
  current_year integer CHECK (current_year >= 1 AND current_year <= 4),
  cgpa numeric,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT students_pkey PRIMARY KEY (roll_no)
);

-- Semesters Table
CREATE TABLE public.semesters (
  id bigint NOT NULL DEFAULT nextval('semesters_id_seq'::regclass),
  roll_no character varying NOT NULL,
  academic_year integer NOT NULL CHECK (academic_year >= 1 AND academic_year <= 4),
  semester integer NOT NULL CHECK (semester = ANY (ARRAY[1, 2])),
  sgpa numeric,
  CONSTRAINT semesters_pkey PRIMARY KEY (id),
  CONSTRAINT semesters_roll_no_fkey FOREIGN KEY (roll_no) REFERENCES public.students(roll_no)
);

-- Subjects Table
CREATE TABLE public.subjects (
  subject_code character varying NOT NULL,
  subject_name character varying NOT NULL,
  credits integer NOT NULL,
  CONSTRAINT subjects_pkey PRIMARY KEY (subject_code)
);

-- Results Table
CREATE TABLE public.results (
  id bigint NOT NULL DEFAULT nextval('results_id_seq'::regclass),
  roll_no character varying NOT NULL,
  subject_code character varying NOT NULL,
  academic_year integer NOT NULL,
  semester integer NOT NULL,
  marks integer,
  grade character varying,
  status character varying CHECK (status::text = ANY (ARRAY['PASS'::character varying, 'BACKLOG'::character varying]::text[])),
  CONSTRAINT results_pkey PRIMARY KEY (id),
  CONSTRAINT results_roll_no_fkey FOREIGN KEY (roll_no) REFERENCES public.students(roll_no),
  CONSTRAINT results_subject_code_fkey FOREIGN KEY (subject_code) REFERENCES public.subjects(subject_code)
);

-- Mid Marks Table
CREATE TABLE public.mid_marks (
  id bigint NOT NULL DEFAULT nextval('mid_marks_id_seq'::regclass),
  roll_no character varying NOT NULL,
  subject_code character varying NOT NULL,
  academic_year integer NOT NULL,
  semester integer NOT NULL,
  mid1 integer,
  mid2 integer,
  CONSTRAINT mid_marks_pkey PRIMARY KEY (id),
  CONSTRAINT mid_marks_roll_no_fkey FOREIGN KEY (roll_no) REFERENCES public.students(roll_no),
  CONSTRAINT mid_marks_subject_code_fkey FOREIGN KEY (subject_code) REFERENCES public.subjects(subject_code)
);

-- Backlogs Table
CREATE TABLE public.backlogs (
  id bigint NOT NULL DEFAULT nextval('backlogs_id_seq'::regclass),
  roll_no character varying NOT NULL,
  subject_code character varying NOT NULL,
  original_year integer NOT NULL,
  original_semester integer NOT NULL,
  attempts integer DEFAULT 1,
  status character varying CHECK (status::text = ANY (ARRAY['ACTIVE'::character varying, 'CLEARED'::character varying]::text[])),
  cleared_year integer,
  cleared_semester integer,
  CONSTRAINT backlogs_pkey PRIMARY KEY (id),
  CONSTRAINT backlogs_roll_no_fkey FOREIGN KEY (roll_no) REFERENCES public.students(roll_no),
  CONSTRAINT backlogs_subject_code_fkey FOREIGN KEY (subject_code) REFERENCES public.subjects(subject_code)
);

-- Notifications Table
CREATE TABLE public.notifications (
  id bigint NOT NULL DEFAULT nextval('notifications_id_seq'::regclass),
  roll_no character varying,
  title character varying NOT NULL,
  message text NOT NULL,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT notifications_pkey PRIMARY KEY (id),
  CONSTRAINT notifications_roll_no_fkey FOREIGN KEY (roll_no) REFERENCES public.students(roll_no)
);
a