"use client";

import * as React from "react";

import { emptyResume, newId } from "@/lib/resume-schema/defaults";
import { renumberOrder } from "@/lib/resume-schema/priority";
import type {
  Bullet,
  Certification,
  Education,
  Experience,
  Project,
  Resume,
  SkillGroup,
} from "@/lib/resume-schema/schema";

const STORAGE_KEY = "rb_builder_draft";

type BulletSection = "experience" | "projects";

interface BuilderContextValue {
  resume: Resume;
  /** True once the client has finished attempting to load a saved draft. */
  hydrated: boolean;
  /** Shallow-merge a patch into the resume root (e.g. `{ summary: {...} }`). */
  update: (patch: Partial<Resume>) => void;
  /** Replace the whole resume (used by the intro page's mode switch, etc). */
  setResume: (resume: Resume) => void;
  setMode: (mode: Resume["meta"]["mode"]) => void;
  setTargetRole: (targetRole: string) => void;
  /** Clears the draft and starts over from a blank resume. */
  reset: (mode?: Resume["meta"]["mode"]) => void;

  addExperience: () => string;
  updateExperience: (id: string, patch: Partial<Experience>) => void;
  removeExperience: (id: string) => void;
  setExperienceList: (list: Experience[]) => void;

  addProject: () => string;
  updateProject: (id: string, patch: Partial<Project>) => void;
  removeProject: (id: string) => void;
  setProjectList: (list: Project[]) => void;

  addEducation: () => string;
  updateEducation: (id: string, patch: Partial<Education>) => void;
  removeEducation: (id: string) => void;
  setEducationList: (list: Education[]) => void;

  addSkillGroup: () => string;
  updateSkillGroup: (id: string, patch: Partial<SkillGroup>) => void;
  removeSkillGroup: (id: string) => void;
  setSkillList: (list: SkillGroup[]) => void;

  addCertification: () => string;
  updateCertification: (id: string, patch: Partial<Certification>) => void;
  removeCertification: (id: string) => void;
  setCertificationList: (list: Certification[]) => void;

  addBullet: (section: BulletSection, parentId: string) => string;
  removeBullet: (section: BulletSection, parentId: string, bulletId: string) => void;
}

const BuilderContext = React.createContext<BuilderContextValue | null>(null);

function newBullet(priority: number, order: number): Bullet {
  return { id: newId(), text: "", priority, order };
}

export function BuilderProvider({ children }: { children: React.ReactNode }) {
  const [resume, setResumeState] = React.useState<Resume>(() =>
    emptyResume("manual", "resume")
  );
  const [hydrated, setHydrated] = React.useState(false);

  // Load any saved draft once, on the client, after the first paint. This is
  // a one-time sync from an external store (localStorage), not state derived
  // from props/state, so it belongs in an effect despite the lint rule below.
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Resume;
        if (parsed?.meta && parsed.contact) {
          // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time external-store read on mount
          setResumeState(parsed);
        }
      }
    } catch {
      // Corrupt or inaccessible storage — fall back to a blank draft.
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist every change, once we're past the initial load.
  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resume));
    } catch {
      // Ignore quota/availability errors — the in-memory state still works.
    }
  }, [resume, hydrated]);

  const setResume = React.useCallback((next: Resume) => setResumeState(next), []);

  const update = React.useCallback((patch: Partial<Resume>) => {
    setResumeState((prev) => ({ ...prev, ...patch }));
  }, []);

  const setMode = React.useCallback((mode: Resume["meta"]["mode"]) => {
    setResumeState((prev) => ({ ...prev, meta: { ...prev.meta, mode } }));
  }, []);

  const setTargetRole = React.useCallback((targetRole: string) => {
    setResumeState((prev) => ({
      ...prev,
      meta: { ...prev.meta, targetRole: targetRole || undefined },
    }));
  }, []);

  const reset = React.useCallback((mode?: Resume["meta"]["mode"]) => {
    setResumeState((prev) => emptyResume("manual", mode ?? prev.meta.mode));
  }, []);

  // ---- experience ----
  const addExperience = React.useCallback(() => {
    const id = newId();
    setResumeState((prev) => {
      const item: Experience = {
        id,
        company: "",
        role: "",
        location: "",
        startDate: "",
        endDate: null,
        current: false,
        bullets: [],
        priority: 2,
        order: 0,
      };
      return {
        ...prev,
        experience: renumberOrder([...prev.experience, item]),
      };
    });
    return id;
  }, []);

  const updateExperience = React.useCallback(
    (id: string, patch: Partial<Experience>) => {
      setResumeState((prev) => ({
        ...prev,
        experience: prev.experience.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    []
  );

  const removeExperience = React.useCallback((id: string) => {
    setResumeState((prev) => ({
      ...prev,
      experience: renumberOrder(prev.experience.filter((item) => item.id !== id)),
    }));
  }, []);

  const setExperienceList = React.useCallback((list: Experience[]) => {
    setResumeState((prev) => ({ ...prev, experience: renumberOrder(list) }));
  }, []);

  // ---- projects ----
  const addProject = React.useCallback(() => {
    const id = newId();
    setResumeState((prev) => {
      const item: Project = {
        id,
        name: "",
        description: "",
        techStack: [],
        bullets: [],
        priority: 4,
        order: 0,
      };
      return { ...prev, projects: renumberOrder([...prev.projects, item]) };
    });
    return id;
  }, []);

  const updateProject = React.useCallback((id: string, patch: Partial<Project>) => {
    setResumeState((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  }, []);

  const removeProject = React.useCallback((id: string) => {
    setResumeState((prev) => ({
      ...prev,
      projects: renumberOrder(prev.projects.filter((item) => item.id !== id)),
    }));
  }, []);

  const setProjectList = React.useCallback((list: Project[]) => {
    setResumeState((prev) => ({ ...prev, projects: renumberOrder(list) }));
  }, []);

  // ---- education ----
  const addEducation = React.useCallback(() => {
    const id = newId();
    setResumeState((prev) => {
      const item: Education = {
        id,
        institution: "",
        degree: "",
        highlights: [],
        order: 0,
      };
      return { ...prev, education: renumberOrder([...prev.education, item]) };
    });
    return id;
  }, []);

  const updateEducation = React.useCallback((id: string, patch: Partial<Education>) => {
    setResumeState((prev) => ({
      ...prev,
      education: prev.education.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  }, []);

  const removeEducation = React.useCallback((id: string) => {
    setResumeState((prev) => ({
      ...prev,
      education: renumberOrder(prev.education.filter((item) => item.id !== id)),
    }));
  }, []);

  const setEducationList = React.useCallback((list: Education[]) => {
    setResumeState((prev) => ({ ...prev, education: renumberOrder(list) }));
  }, []);

  // ---- skills ----
  const addSkillGroup = React.useCallback(() => {
    const id = newId();
    setResumeState((prev) => {
      const item: SkillGroup = { id, label: "", items: [], order: 0 };
      return { ...prev, skills: renumberOrder([...prev.skills, item]) };
    });
    return id;
  }, []);

  const updateSkillGroup = React.useCallback((id: string, patch: Partial<SkillGroup>) => {
    setResumeState((prev) => ({
      ...prev,
      skills: prev.skills.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);

  const removeSkillGroup = React.useCallback((id: string) => {
    setResumeState((prev) => ({
      ...prev,
      skills: renumberOrder(prev.skills.filter((item) => item.id !== id)),
    }));
  }, []);

  const setSkillList = React.useCallback((list: SkillGroup[]) => {
    setResumeState((prev) => ({ ...prev, skills: renumberOrder(list) }));
  }, []);

  // ---- certifications ----
  const addCertification = React.useCallback(() => {
    const id = newId();
    setResumeState((prev) => {
      const item: Certification = { id, name: "", priority: 4, order: 0 };
      return { ...prev, certifications: renumberOrder([...prev.certifications, item]) };
    });
    return id;
  }, []);

  const updateCertification = React.useCallback(
    (id: string, patch: Partial<Certification>) => {
      setResumeState((prev) => ({
        ...prev,
        certifications: prev.certifications.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    []
  );

  const removeCertification = React.useCallback((id: string) => {
    setResumeState((prev) => ({
      ...prev,
      certifications: renumberOrder(prev.certifications.filter((item) => item.id !== id)),
    }));
  }, []);

  const setCertificationList = React.useCallback((list: Certification[]) => {
    setResumeState((prev) => ({ ...prev, certifications: renumberOrder(list) }));
  }, []);

  // ---- bullets (shared by experience + projects) ----
  const addBullet = React.useCallback((section: BulletSection, parentId: string) => {
    const id = newId();
    setResumeState((prev) => {
      const list = prev[section] as Array<Experience | Project>;
      const updated = list.map((item) => {
        if (item.id !== parentId) return item;
        const bullet: Bullet = { ...newBullet(3, 0), id };
        return { ...item, bullets: renumberOrder([...item.bullets, bullet]) };
      });
      return { ...prev, [section]: updated } as Resume;
    });
    return id;
  }, []);

  const removeBullet = React.useCallback(
    (section: BulletSection, parentId: string, bulletId: string) => {
      setResumeState((prev) => {
        const list = prev[section] as Array<Experience | Project>;
        const updated = list.map((item) => {
          if (item.id !== parentId) return item;
          return {
            ...item,
            bullets: renumberOrder(item.bullets.filter((b) => b.id !== bulletId)),
          };
        });
        return { ...prev, [section]: updated } as Resume;
      });
    },
    []
  );

  const value = React.useMemo<BuilderContextValue>(
    () => ({
      resume,
      hydrated,
      update,
      setResume,
      setMode,
      setTargetRole,
      reset,
      addExperience,
      updateExperience,
      removeExperience,
      setExperienceList,
      addProject,
      updateProject,
      removeProject,
      setProjectList,
      addEducation,
      updateEducation,
      removeEducation,
      setEducationList,
      addSkillGroup,
      updateSkillGroup,
      removeSkillGroup,
      setSkillList,
      addCertification,
      updateCertification,
      removeCertification,
      setCertificationList,
      addBullet,
      removeBullet,
    }),
    [
      resume,
      hydrated,
      update,
      setResume,
      setMode,
      setTargetRole,
      reset,
      addExperience,
      updateExperience,
      removeExperience,
      setExperienceList,
      addProject,
      updateProject,
      removeProject,
      setProjectList,
      addEducation,
      updateEducation,
      removeEducation,
      setEducationList,
      addSkillGroup,
      updateSkillGroup,
      removeSkillGroup,
      setSkillList,
      addCertification,
      updateCertification,
      removeCertification,
      setCertificationList,
      addBullet,
      removeBullet,
    ]
  );

  return <BuilderContext.Provider value={value}>{children}</BuilderContext.Provider>;
}

export function useBuilder(): BuilderContextValue {
  const ctx = React.useContext(BuilderContext);
  if (!ctx) {
    throw new Error("useBuilder must be used within a BuilderProvider");
  }
  return ctx;
}
