import type { LlmStructuredResponseSchema } from "@/lib/llm/types";

const requiredStringArraySchema = {
  type: "array",
  minItems: 1,
  items: {
    type: "string",
    minLength: 1
  }
} as const;

export const prdResponseSchema: LlmStructuredResponseSchema = {
  name: "prd_output",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    required: [
      "summary",
      "userPersona",
      "features",
      "pages",
      "dataModels",
      "userFlows",
      "acceptanceCriteria",
      "codexPrompt",
      "implementationPlan"
    ],
    properties: {
      summary: { type: "string", minLength: 1 },
      userPersona: {
        type: "array",
        minItems: 1,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "description", "goals", "frustrations"],
          properties: {
            name: { type: "string", minLength: 1 },
            description: { type: "string", minLength: 1 },
            goals: requiredStringArraySchema,
            frustrations: requiredStringArraySchema
          }
        }
      },
      features: {
        type: "array",
        minItems: 1,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["title", "description", "priority"],
          properties: {
            title: { type: "string", minLength: 1 },
            description: { type: "string", minLength: 1 },
            priority: {
              type: "string",
              enum: ["P0", "P1", "P2"]
            }
          }
        }
      },
      pages: {
        type: "array",
        minItems: 1,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "purpose", "keyModules"],
          properties: {
            name: { type: "string", minLength: 1 },
            purpose: { type: "string", minLength: 1 },
            keyModules: requiredStringArraySchema
          }
        }
      },
      dataModels: {
        type: "array",
        minItems: 1,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "fields", "notes"],
          properties: {
            name: { type: "string", minLength: 1 },
            fields: requiredStringArraySchema,
            notes: { type: "string", minLength: 1 }
          }
        }
      },
      userFlows: {
        type: "array",
        minItems: 1,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["title", "steps"],
          properties: {
            title: { type: "string", minLength: 1 },
            steps: requiredStringArraySchema
          }
        }
      },
      acceptanceCriteria: requiredStringArraySchema,
      codexPrompt: { type: "string", minLength: 1 },
      implementationPlan: {
        type: "array",
        minItems: 1,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["phase", "objective", "deliverables"],
          properties: {
            phase: { type: "string", minLength: 1 },
            objective: { type: "string", minLength: 1 },
            deliverables: requiredStringArraySchema
          }
        }
      }
    }
  }
};

export const debugResponseSchema: LlmStructuredResponseSchema = {
  name: "debug_output",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    required: [
      "severity",
      "plainExplanation",
      "probableCauses",
      "triageSteps",
      "fixPrompt",
      "rollbackAdvice",
      "doNotTouch"
    ],
    properties: {
      severity: {
        type: "string",
        enum: ["low", "medium", "high", "critical"]
      },
      plainExplanation: { type: "string", minLength: 1 },
      probableCauses: requiredStringArraySchema,
      triageSteps: requiredStringArraySchema,
      fixPrompt: { type: "string", minLength: 1 },
      rollbackAdvice: { type: "string", minLength: 1 },
      doNotTouch: requiredStringArraySchema
    }
  }
};
