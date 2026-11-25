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
      allowed_email_domains: {
        Row: {
          domain: string
        }
        Insert: {
          domain: string
        }
        Update: {
          domain?: string
        }
        Relationships: []
      }
      careers: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          email_sent_at: string | null
          id: number
          possible_match: boolean
          read_at: string | null
          request_id: string | null
          session_id: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          email_sent_at?: string | null
          id?: never
          possible_match?: boolean
          read_at?: string | null
          request_id?: string | null
          session_id?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          email_sent_at?: string | null
          id?: never
          possible_match?: boolean
          read_at?: string | null
          request_id?: string | null
          session_id?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      offers: {
        Row: {
          created_at: string
          hourly_rate: number
          id: string
          message: string | null
          request_id: string
          status: Database["public"]["Enums"]["offer_status"]
          tutor_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          hourly_rate: number
          id?: string
          message?: string | null
          request_id: string
          status?: Database["public"]["Enums"]["offer_status"]
          tutor_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hourly_rate?: number
          id?: string
          message?: string | null
          request_id?: string
          status?: Database["public"]["Enums"]["offer_status"]
          tutor_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "offers_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          career_id: number
          created_at: string
          email: string
          full_name: string
          hourly_rate: number | null
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          semester: number
          updated_at: string
        }
        Insert: {
          career_id: number
          created_at?: string
          email: string
          full_name: string
          hourly_rate?: number | null
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          semester: number
          updated_at?: string
        }
        Update: {
          career_id?: number
          created_at?: string
          email?: string
          full_name?: string
          hourly_rate?: number | null
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          semester?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_career_id_fkey"
            columns: ["career_id"]
            isOneToOne: false
            referencedRelation: "careers"
            referencedColumns: ["id"]
          },
        ]
      }
      requests: {
        Row: {
          career_id: number
          created_at: string
          description: string | null
          duration_minutes: number
          id: string
          participant_count: number
          requester_semester: number
          scheduled_at: string
          status: Database["public"]["Enums"]["request_status"]
          student_id: string
          subject_normalized: string | null
          subject_text: string
          topic: string
          updated_at: string
        }
        Insert: {
          career_id: number
          created_at?: string
          description?: string | null
          duration_minutes: number
          id?: string
          participant_count?: number
          requester_semester?: number
          scheduled_at: string
          status?: Database["public"]["Enums"]["request_status"]
          student_id: string
          subject_normalized?: string | null
          subject_text: string
          topic: string
          updated_at?: string
        }
        Update: {
          career_id?: number
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          participant_count?: number
          requester_semester?: number
          scheduled_at?: string
          status?: Database["public"]["Enums"]["request_status"]
          student_id?: string
          subject_normalized?: string | null
          subject_text?: string
          topic?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "requests_career_id_fkey"
            columns: ["career_id"]
            isOneToOne: false
            referencedRelation: "careers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      session_participants: {
        Row: {
          created_at: string
          email: string
          id: string
          invited_by: string | null
          is_organizer: boolean
          request_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["participant_status"]
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          invited_by?: string | null
          is_organizer?: boolean
          request_id: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["participant_status"]
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          invited_by?: string | null
          is_organizer?: boolean
          request_id?: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["participant_status"]
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "session_participants_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_participants_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          cancelled_at: string | null
          cancelled_by: string | null
          completed_at: string | null
          created_at: string
          duration_minutes: number
          hourly_rate: number
          id: string
          location: string | null
          offer_id: string
          request_id: string
          scheduled_at: string
          status: Database["public"]["Enums"]["session_status"]
          student_id: string
          total_cost: number | null
          tutor_id: string
          updated_at: string
        }
        Insert: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          completed_at?: string | null
          created_at?: string
          duration_minutes: number
          hourly_rate: number
          id?: string
          location?: string | null
          offer_id: string
          request_id: string
          scheduled_at: string
          status?: Database["public"]["Enums"]["session_status"]
          student_id: string
          total_cost?: number | null
          tutor_id: string
          updated_at?: string
        }
        Update: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          completed_at?: string | null
          created_at?: string
          duration_minutes?: number
          hourly_rate?: number
          id?: string
          location?: string | null
          offer_id?: string
          request_id?: string
          scheduled_at?: string
          status?: Database["public"]["Enums"]["session_status"]
          student_id?: string
          total_cost?: number | null
          tutor_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: true
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tutor_subjects: {
        Row: {
          created_at: string
          id: number
          name: string
          name_normalized: string | null
          tutor_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          name: string
          name_normalized?: string | null
          tutor_id: string
        }
        Update: {
          created_at?: string
          id?: never
          name?: string
          name_normalized?: string | null
          tutor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tutor_subjects_tutor_id_fkey"
            columns: ["tutor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_offer: { Args: { p_offer_id: string }; Returns: string }
      cancel_request: { Args: { p_request_id: string }; Returns: undefined }
      cancel_session: { Args: { p_session_id: string }; Returns: undefined }
      complete_session: { Args: { p_session_id: string }; Returns: undefined }
      format_cop: { Args: { p_value: number }; Returns: string }
      get_my_profile: {
        Args: never
        Returns: {
          career_id: number
          created_at: string
          email: string
          full_name: string
          hourly_rate: number | null
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          semester: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_session_contacts: {
        Args: { p_session_id: string }
        Returns: {
          full_name: string
          is_tutor: boolean
          phone: string
          user_id: string
        }[]
      }
      get_tutor_stats: {
        Args: { p_tutor_ids: string[] }
        Returns: {
          completed_sessions: number
          tutor_id: string
        }[]
      }
      invite_participant: {
        Args: { p_email: string; p_request_id: string }
        Returns: {
          is_registered: boolean
          participant_id: string
        }[]
      }
      is_institutional_email: { Args: { p_email: string }; Returns: boolean }
      is_request_member: { Args: { p_request_id: string }; Returns: boolean }
      is_request_student_side: {
        Args: { p_request_id: string }
        Returns: boolean
      }
      make_offer: {
        Args: {
          p_hourly_rate: number
          p_message?: string
          p_request_id: string
        }
        Returns: string
      }
      normalize_text: { Args: { p: string }; Returns: string }
      popular_subjects: {
        Args: { p_career_id: number; p_limit?: number }
        Returns: {
          subject: string
          total: number
        }[]
      }
      remove_participant: {
        Args: { p_participant_id: string }
        Returns: undefined
      }
      request_alert_count: { Args: { p_request_id: string }; Returns: number }
      respond_invitation: {
        Args: { p_accept: boolean; p_participant_id: string }
        Returns: undefined
      }
      set_session_location: {
        Args: { p_location: string; p_session_id: string }
        Returns: undefined
      }
      subjects_match: { Args: { a: string; b: string }; Returns: boolean }
      was_alerted: { Args: { p_request_id: string }; Returns: boolean }
      withdraw_offer: { Args: { p_offer_id: string }; Returns: undefined }
    }
    Enums: {
      notification_type:
        | "nueva_solicitud"
        | "nueva_oferta"
        | "oferta_aceptada"
        | "oferta_no_elegida"
        | "invitacion"
        | "invitacion_respondida"
        | "sesion_confirmada"
        | "lugar_actualizado"
        | "solicitud_cancelada"
        | "sesion_cancelada"
      offer_status: "pendiente" | "aceptada" | "no_elegida" | "retirada"
      participant_status: "pendiente" | "aceptado" | "rechazado"
      request_status: "abierta" | "asignada" | "cancelada"
      session_status: "confirmada" | "completada" | "cancelada"
      user_role: "estudiante" | "tutor" | "ambos"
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
      notification_type: [
        "nueva_solicitud",
        "nueva_oferta",
        "oferta_aceptada",
        "oferta_no_elegida",
        "invitacion",
        "invitacion_respondida",
        "sesion_confirmada",
        "lugar_actualizado",
        "solicitud_cancelada",
        "sesion_cancelada",
      ],
      offer_status: ["pendiente", "aceptada", "no_elegida", "retirada"],
      participant_status: ["pendiente", "aceptado", "rechazado"],
      request_status: ["abierta", "asignada", "cancelada"],
      session_status: ["confirmada", "completada", "cancelada"],
      user_role: ["estudiante", "tutor", "ambos"],
    },
  },
} as const
