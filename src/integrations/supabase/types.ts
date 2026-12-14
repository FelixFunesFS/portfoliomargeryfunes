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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      career_jobs: {
        Row: {
          company: string
          created_at: string
          fit: Json | null
          follow_up_on: string | null
          id: string
          notes: string
          posting: string
          stage: string
          title: string
          updated_at: string
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company?: string
          created_at?: string
          fit?: Json | null
          follow_up_on?: string | null
          id?: string
          notes?: string
          posting?: string
          stage?: string
          title?: string
          updated_at?: string
          url?: string
          user_id: string
        }
        Update: {
          company?: string
          created_at?: string
          fit?: Json | null
          follow_up_on?: string | null
          id?: string
          notes?: string
          posting?: string
          stage?: string
          title?: string
          updated_at?: string
          url?: string
          user_id?: string
        }
        Relationships: []
      }
      career_materials: {
        Row: {
          content: string
          created_at: string
          id: string
          job_id: string
          kind: string
          request_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          id?: string
          job_id: string
          kind: string
          request_id?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          job_id?: string
          kind?: string
          request_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "career_materials_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "career_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      mkq_ai_requests: {
        Row: {
          command: string
          created_at: string
          id: string
          result: Json | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          command: string
          created_at?: string
          id: string
          result?: Json | null
          status?: string
          user_id: string
        }
        Update: {
          command?: string
          created_at?: string
          id?: string
          result?: Json | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      mkq_billing_drafts: {
        Row: {
          ach_enabled: boolean
          cadence: string
          card_enabled: boolean
          client_id: string
          created_at: string
          deleted_at: string | null
          due_date: string
          id: string
          line_items: NonNullable<Json>
          notes: string
          save_card: boolean
          square_invoice_id: string | null
          square_invoice_url: string | null
          square_order_id: string | null
          square_payment_link_id: string | null
          square_payment_link_url: string | null
          square_plan_id: string | null
          square_subscription_id: string | null
          status: string
          surcharge_requested: boolean
          tax_confirmed: boolean
          tax_mode: string
          tax_percent: number
          title: string
        }
        ComputedFields: never
        Insert: {
          ach_enabled?: boolean
          cadence?: string
          card_enabled?: boolean
          client_id: string
          created_at?: string
          deleted_at?: string | null
          due_date?: string
          id?: string
          line_items?: NonNullable<Json>
          notes?: string
          save_card?: boolean
          square_invoice_id?: string | null
          square_invoice_url?: string | null
          square_order_id?: string | null
          square_payment_link_id?: string | null
          square_payment_link_url?: string | null
          square_plan_id?: string | null
          square_subscription_id?: string | null
          status?: string
          surcharge_requested?: boolean
          tax_confirmed?: boolean
          tax_mode?: string
          tax_percent?: number
          title: string
        }
        Update: {
          ach_enabled?: boolean
          cadence?: string
          card_enabled?: boolean
          client_id?: string
          created_at?: string
          deleted_at?: string | null
          due_date?: string
          id?: string
          line_items?: NonNullable<Json>
          notes?: string
          save_card?: boolean
          square_invoice_id?: string | null
          square_invoice_url?: string | null
          square_order_id?: string | null
          square_payment_link_id?: string | null
          square_payment_link_url?: string | null
          square_plan_id?: string | null
          square_subscription_id?: string | null
          status?: string
          surcharge_requested?: boolean
          tax_confirmed?: boolean
          tax_mode?: string
          tax_percent?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "mkq_billing_drafts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "mkq_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      mkq_billing_edits: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          kind: string
          original: NonNullable<Json>
          proposed: NonNullable<Json>
          result: Json | null
          square_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          kind: string
          original: NonNullable<Json>
          proposed: NonNullable<Json>
          result?: Json | null
          square_id: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          kind?: string
          original?: NonNullable<Json>
          proposed?: NonNullable<Json>
          result?: Json | null
          square_id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      mkq_clients: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          notes: string
          square_customer_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          id?: string
          name: string
          notes?: string
          square_customer_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          square_customer_id?: string | null
        }
        Relationships: []
      }
      mkq_owner_emails: {
        Row: {
          email: string
        }
        ComputedFields: never
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      mkq_project_reviews: {
        Row: {
          bugs: NonNullable<Json>
          created_at: string
          deferred: NonNullable<Json>
          delivery_status: string
          domain_status: string
          edge_cases: NonNullable<Json>
          features: NonNullable<Json>
          id: string
          prd_status: string
          project_id: string
          project_kind: string
          pwa_status: string
          requested: NonNullable<Json>
          reviewed_at: string
          source_commit: string
          source_reference: string
          summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bugs?: NonNullable<Json>
          created_at?: string
          deferred?: NonNullable<Json>
          delivery_status?: string
          domain_status?: string
          edge_cases?: NonNullable<Json>
          features?: NonNullable<Json>
          id?: string
          prd_status?: string
          project_id: string
          project_kind?: string
          pwa_status?: string
          requested?: NonNullable<Json>
          reviewed_at?: string
          source_commit?: string
          source_reference?: string
          summary?: string
          updated_at?: string
        }
        Update: {
          bugs?: NonNullable<Json>
          created_at?: string
          deferred?: NonNullable<Json>
          delivery_status?: string
          domain_status?: string
          edge_cases?: NonNullable<Json>
          features?: NonNullable<Json>
          id?: string
          prd_status?: string
          project_id?: string
          project_kind?: string
          pwa_status?: string
          requested?: NonNullable<Json>
          reviewed_at?: string
          source_commit?: string
          source_reference?: string
          summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mkq_project_reviews_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "mkq_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      mkq_projects: {
        Row: {
          client_id: string
          created_at: string
          hosting_cents: number
          hosting_tax_percent: number
          id: string
          name: string
          scope: string
          source_project_id: string | null
          status: string
          url: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          hosting_cents?: number
          hosting_tax_percent?: number
          id?: string
          name: string
          scope?: string
          source_project_id?: string | null
          status?: string
          url?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          hosting_cents?: number
          hosting_tax_percent?: number
          id?: string
          name?: string
          scope?: string
          source_project_id?: string | null
          status?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "mkq_projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "mkq_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      mkq_square_invoices: {
        Row: {
          amount_cents: number | null
          client_id: string | null
          created_at: string | null
          currency: string | null
          due_date: string | null
          id: string
          invoice_number: string | null
          location_id: string
          order_id: string | null
          paid_cents: number | null
          project_id: string | null
          public_url: string | null
          scheduled_at: string | null
          status: string
          subscription_id: string | null
          synced_at: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          client_id?: string | null
          created_at?: string | null
          currency?: string | null
          due_date?: string | null
          id: string
          invoice_number?: string | null
          location_id: string
          order_id?: string | null
          paid_cents?: number | null
          project_id?: string | null
          public_url?: string | null
          scheduled_at?: string | null
          status: string
          subscription_id?: string | null
          synced_at?: string
          title?: string
          updated_at?: string | null
        }
        Update: {
          amount_cents?: number | null
          client_id?: string | null
          created_at?: string | null
          currency?: string | null
          due_date?: string | null
          id?: string
          invoice_number?: string | null
          location_id?: string
          order_id?: string | null
          paid_cents?: number | null
          project_id?: string | null
          public_url?: string | null
          scheduled_at?: string | null
          status?: string
          subscription_id?: string | null
          synced_at?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mkq_square_invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "mkq_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mkq_square_invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "mkq_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      mkq_square_payments: {
        Row: {
          amount_cents: number | null
          client_id: string | null
          created_at: string | null
          currency: string | null
          id: string
          location_id: string
          note: string
          order_id: string | null
          receipt_url: string | null
          refunded_cents: number
          source_type: string
          status: string
          synced_at: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          client_id?: string | null
          created_at?: string | null
          currency?: string | null
          id: string
          location_id: string
          note?: string
          order_id?: string | null
          receipt_url?: string | null
          refunded_cents?: number
          source_type?: string
          status: string
          synced_at?: string
          updated_at?: string | null
        }
        Update: {
          amount_cents?: number | null
          client_id?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          location_id?: string
          note?: string
          order_id?: string | null
          receipt_url?: string | null
          refunded_cents?: number
          source_type?: string
          status?: string
          synced_at?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mkq_square_payments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "mkq_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      mkq_square_subscriptions: {
        Row: {
          amount_cents: number | null
          cadence: string | null
          canceled_date: string | null
          charged_through_date: string | null
          client_id: string
          currency: string | null
          has_saved_card: boolean
          hosting_tax_default: number | null
          id: string
          location_id: string
          name: string
          plan_id: string | null
          project_id: string | null
          start_date: string | null
          status: string
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          cadence?: string | null
          canceled_date?: string | null
          charged_through_date?: string | null
          client_id: string
          currency?: string | null
          has_saved_card?: boolean
          hosting_tax_default?: number | null
          id: string
          location_id: string
          name: string
          plan_id?: string | null
          project_id?: string | null
          start_date?: string | null
          status: string
          synced_at?: string
        }
        Update: {
          amount_cents?: number | null
          cadence?: string | null
          canceled_date?: string | null
          charged_through_date?: string | null
          client_id?: string
          currency?: string | null
          has_saved_card?: boolean
          hosting_tax_default?: number | null
          id?: string
          location_id?: string
          name?: string
          plan_id?: string | null
          project_id?: string | null
          start_date?: string | null
          status?: string
          synced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mkq_square_subscriptions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "mkq_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mkq_square_subscriptions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "mkq_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      mkq_webhook_events: {
        Row: {
          event_id: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          received_at?: string
        }
        Update: {
          event_id?: string
          received_at?: string
        }
        Relationships: []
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
      claim_mkq_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
