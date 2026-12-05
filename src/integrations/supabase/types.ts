export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      case_student_names: {
        Row: {
          age: number | null
          case_id: string
          created_at: string
          full_name: string
          school_id: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          case_id: string
          created_at?: string
          full_name: string
          school_id: string
        }
        Update: {
          age?: number | null
          case_id?: string
          created_at?: string
          full_name?: string
          school_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_student_names_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: true
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_student_names_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      case_updates: {
        Row: {
          action: Database["public"]["Enums"]["update_action"]
          author: string
          case_id: string
          created_at: string
          id: string
          notes: string
        }
        ComputedFields: never
        Insert: {
          action: Database["public"]["Enums"]["update_action"]
          author: string
          case_id: string
          created_at?: string
          id?: string
          notes?: string
        }
        Update: {
          action?: Database["public"]["Enums"]["update_action"]
          author?: string
          case_id?: string
          created_at?: string
          id?: string
          notes?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_updates_author_fkey"
            columns: ["author"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_updates_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      cases: {
        Row: {
          assigned_to: string | null
          attendance_after: number | null
          attendance_before: number | null
          case_number: string
          case_seq: number
          created_at: string
          created_by: string
          date_referred: string | null
          date_resolved: string | null
          description: string
          first_followup_at: string | null
          flagged_by: string
          gender: string
          id: string
          last_updated_by: string
          outcome: Database["public"]["Enums"]["case_outcome"] | null
          priority: Database["public"]["Enums"]["case_priority"]
          referral_notes: string | null
          referral_partner_id: string | null
          referral_service: string | null
          school_id: string
          sensitive_concern: boolean
          status: Database["public"]["Enums"]["case_status"]
          student_class: string
          student_code: string
          updated_at: string
          warning_signs: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          attendance_after?: number | null
          attendance_before?: number | null
          case_number: string
          case_seq?: number
          created_at?: string
          created_by: string
          date_referred?: string | null
          date_resolved?: string | null
          description?: string
          first_followup_at?: string | null
          flagged_by: string
          gender: string
          id?: string
          last_updated_by: string
          outcome?: Database["public"]["Enums"]["case_outcome"] | null
          priority?: Database["public"]["Enums"]["case_priority"]
          referral_notes?: string | null
          referral_partner_id?: string | null
          referral_service?: string | null
          school_id: string
          sensitive_concern?: boolean
          status?: Database["public"]["Enums"]["case_status"]
          student_class: string
          student_code: string
          updated_at?: string
          warning_signs?: NonNullable<Json>
        }
        Update: {
          assigned_to?: string | null
          attendance_after?: number | null
          attendance_before?: number | null
          case_number?: string
          case_seq?: number
          created_at?: string
          created_by?: string
          date_referred?: string | null
          date_resolved?: string | null
          description?: string
          first_followup_at?: string | null
          flagged_by?: string
          gender?: string
          id?: string
          last_updated_by?: string
          outcome?: Database["public"]["Enums"]["case_outcome"] | null
          priority?: Database["public"]["Enums"]["case_priority"]
          referral_notes?: string | null
          referral_partner_id?: string | null
          referral_service?: string | null
          school_id?: string
          sensitive_concern?: boolean
          status?: Database["public"]["Enums"]["case_status"]
          student_class?: string
          student_code?: string
          updated_at?: string
          warning_signs?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "cases_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_flagged_by_fkey"
            columns: ["flagged_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_referral_partner_id_fkey"
            columns: ["referral_partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          active: boolean
          contact_detail: string | null
          contact_person: string | null
          created_at: string
          id: string
          name: string
          service_type: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          contact_detail?: string | null
          contact_person?: string | null
          created_at?: string
          id?: string
          name: string
          service_type: string
        }
        Update: {
          active?: boolean
          contact_detail?: string | null
          contact_person?: string | null
          created_at?: string
          id?: string
          name?: string
          service_type?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          access_code: string
          active: boolean
          created_at: string
          full_name: string
          id: string
          school_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_code: string
          active?: boolean
          created_at?: string
          full_name: string
          id: string
          school_id?: string | null
          updated_at?: string
        }
        Update: {
          access_code?: string
          active?: boolean
          created_at?: string
          full_name?: string
          id?: string
          school_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          created_at: string
          id: string
          name: string
          school_number: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          school_number: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          school_number?: string
        }
        Relationships: []
      }
      settings: {
        Row: {
          id: number
          overdue_days_high: number
          overdue_days_other: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          overdue_days_high?: number
          overdue_days_other?: number
          updated_at?: string
        }
        Update: {
          id?: number
          overdue_days_high?: number
          overdue_days_other?: number
          updated_at?: string
        }
        Relationships: []
      }
      student_code_counters: {
        Row: {
          last_serial: number
          school_id: string
          student_class: string
        }
        ComputedFields: never
        Insert: {
          last_serial?: number
          school_id: string
          student_class: string
        }
        Update: {
          last_serial?: number
          school_id?: string
          student_class?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_code_counters_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_case_update: {
        Args: {
          p_action: Database["public"]["Enums"]["update_action"]
          p_case_id: string
          p_notes: string
        }
        Returns: {
          action: Database["public"]["Enums"]["update_action"]
          author: string
          case_id: string
          created_at: string
          id: string
          notes: string
        }
        SetofOptions: {
          from: "*"
          to: "case_updates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_case: { Args: { p_case_id: string }; Returns: undefined }
      find_open_case: {
        Args: { _code: string; _school: string }
        Returns: {
          case_number: string
          id: string
          priority: Database["public"]["Enums"]["case_priority"]
          status: Database["public"]["Enums"]["case_status"]
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      my_school: { Args: Record<PropertyKey, never>; Returns: string }
      profile_basics: {
        Args: { _ids: string[] }
        Returns: {
          full_name: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          school_id: string
        }[]
      }
      school_staff: {
        Args: Record<PropertyKey, never>
        Returns: {
          full_name: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
        }[]
      }
    }
    Enums: {
      app_role: "teacher" | "school_admin" | "social_worker" | "team_admin"
      case_outcome:
        | "back_on_track"
        | "referred_handed_over"
        | "closed"
        | "graduated"
      case_priority: "low" | "medium" | "high"
      case_status: "flagged" | "in_follow_up" | "referred" | "resolved"
      update_action:
        | "student_meeting"
        | "family_contact"
        | "teacher_meeting"
        | "material_support"
        | "in_school_counseling"
        | "referral"
        | "note"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["teacher", "school_admin", "social_worker", "team_admin"],
      case_outcome: [
        "back_on_track",
        "referred_handed_over",
        "closed",
        "graduated",
      ],
      case_priority: ["low", "medium", "high"],
      case_status: ["flagged", "in_follow_up", "referred", "resolved"],
      update_action: [
        "student_meeting",
        "family_contact",
        "teacher_meeting",
        "material_support",
        "in_school_counseling",
        "referral",
        "note",
      ],
    },
  },
} as const
