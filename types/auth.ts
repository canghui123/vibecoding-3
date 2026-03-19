export type AuthenticatedUserContext = {
  userId: string;
  email: string | null;
  workspaceId: string | null;
};

export type SessionState =
  | {
      status: "authenticated";
      user: AuthenticatedUserContext;
    }
  | {
      status: "anonymous" | "unavailable";
      user: null;
    };

export type GenerationPersistenceContext =
  | {
      mode: "authenticated";
      userId: string;
      workspaceId: string | null;
    }
  | {
      mode: "anonymous" | "unavailable";
      userId: null;
      workspaceId: null;
    };

export type HistoryQueryScope =
  | {
      status: "authenticated";
      userId: string;
      workspaceId: string | null;
    }
  | {
      status: "anonymous" | "unavailable";
      userId: null;
      workspaceId: null;
    };
