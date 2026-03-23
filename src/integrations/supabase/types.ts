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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      ai_features: {
        Row: {
          accuracy: number
          alerts: number
          created_at: string
          description: string
          enabled: boolean
          id: string
          name: string
          predictions: number
          updated_at: string
        }
        Insert: {
          accuracy?: number
          alerts?: number
          created_at?: string
          description?: string
          enabled?: boolean
          id?: string
          name: string
          predictions?: number
          updated_at?: string
        }
        Update: {
          accuracy?: number
          alerts?: number
          created_at?: string
          description?: string
          enabled?: boolean
          id?: string
          name?: string
          predictions?: number
          updated_at?: string
        }
        Relationships: []
      }
      client_companies: {
        Row: {
          active_users: number
          billing_status: string
          contact_email: string | null
          contact_phone: string | null
          country: string
          created_at: string
          drivers: number
          fleet_prefix: string
          fleet_size: number
          id: string
          name: string
          owner_user_id: string | null
          plan: string
          status: string
          tracking_devices: number
          tracking_tier: string
          updated_at: string
        }
        Insert: {
          active_users?: number
          billing_status?: string
          contact_email?: string | null
          contact_phone?: string | null
          country?: string
          created_at?: string
          drivers?: number
          fleet_prefix?: string
          fleet_size?: number
          id?: string
          name: string
          owner_user_id?: string | null
          plan?: string
          status?: string
          tracking_devices?: number
          tracking_tier?: string
          updated_at?: string
        }
        Update: {
          active_users?: number
          billing_status?: string
          contact_email?: string | null
          contact_phone?: string | null
          country?: string
          created_at?: string
          drivers?: number
          fleet_prefix?: string
          fleet_size?: number
          id?: string
          name?: string
          owner_user_id?: string | null
          plan?: string
          status?: string
          tracking_devices?: number
          tracking_tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      drivers: {
        Row: {
          company_id: string
          created_at: string
          deductions: number
          email: string | null
          full_name: string
          id: string
          image_index: number
          joined_date: string | null
          license_class: string | null
          license_expiry: string | null
          napsa: number
          nhima: number
          nrc: string | null
          phone: string | null
          rating: number
          salary: number
          short_name: string
          status: string
          trips_count: number
          truck_id: string | null
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          deductions?: number
          email?: string | null
          full_name: string
          id?: string
          image_index?: number
          joined_date?: string | null
          license_class?: string | null
          license_expiry?: string | null
          napsa?: number
          nhima?: number
          nrc?: string | null
          phone?: string | null
          rating?: number
          salary?: number
          short_name: string
          status?: string
          trips_count?: number
          truck_id?: string | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          deductions?: number
          email?: string | null
          full_name?: string
          id?: string
          image_index?: number
          joined_date?: string | null
          license_class?: string | null
          license_expiry?: string | null
          napsa?: number
          nhima?: number
          nrc?: string | null
          phone?: string | null
          rating?: number
          salary?: number
          short_name?: string
          status?: string
          trips_count?: number
          truck_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "drivers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "client_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drivers_truck_id_fkey"
            columns: ["truck_id"]
            isOneToOne: false
            referencedRelation: "trucks"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount: number
          attachments: Json
          company_id: string
          counterparty: string
          created_at: string
          created_by: string
          description: string
          id: string
          invoice_number: string
          linked_ref: string
          linked_ref_type: string
          route: string | null
          status: string
          submitted_at: string | null
          supplier_invoice_number: string | null
          supplier_vat_number: string | null
          total_with_vat: number
          truck_id: string | null
          type: string
          updated_at: string
          validated_at: string | null
          vat: number
          vat_rate: number
          zra_invoice_id: string
          zra_qr_ref: string
        }
        Insert: {
          amount?: number
          attachments?: Json
          company_id: string
          counterparty: string
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          invoice_number: string
          linked_ref?: string
          linked_ref_type?: string
          route?: string | null
          status?: string
          submitted_at?: string | null
          supplier_invoice_number?: string | null
          supplier_vat_number?: string | null
          total_with_vat?: number
          truck_id?: string | null
          type?: string
          updated_at?: string
          validated_at?: string | null
          vat?: number
          vat_rate?: number
          zra_invoice_id?: string
          zra_qr_ref?: string
        }
        Update: {
          amount?: number
          attachments?: Json
          company_id?: string
          counterparty?: string
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          invoice_number?: string
          linked_ref?: string
          linked_ref_type?: string
          route?: string | null
          status?: string
          submitted_at?: string | null
          supplier_invoice_number?: string | null
          supplier_vat_number?: string | null
          total_with_vat?: number
          truck_id?: string | null
          type?: string
          updated_at?: string
          validated_at?: string | null
          vat?: number
          vat_rate?: number
          zra_invoice_id?: string
          zra_qr_ref?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "client_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      job_cards: {
        Row: {
          assigned_staff: string | null
          closed_at: string | null
          company_id: string
          created_at: string
          created_by: string
          description: string | null
          event_log: Json
          freelancer_hours: number | null
          freelancer_name: string | null
          freelancer_rate: number | null
          id: string
          issue: string
          labour_cost: number
          labour_type: string
          linked_pos: string[]
          parts: Json
          priority: string
          serial_number: string
          service_type: string
          status: string
          total_cost: number
          truck_id: string
          updated_at: string
          vat: number
        }
        Insert: {
          assigned_staff?: string | null
          closed_at?: string | null
          company_id: string
          created_at?: string
          created_by?: string
          description?: string | null
          event_log?: Json
          freelancer_hours?: number | null
          freelancer_name?: string | null
          freelancer_rate?: number | null
          id?: string
          issue: string
          labour_cost?: number
          labour_type?: string
          linked_pos?: string[]
          parts?: Json
          priority?: string
          serial_number: string
          service_type?: string
          status?: string
          total_cost?: number
          truck_id: string
          updated_at?: string
          vat?: number
        }
        Update: {
          assigned_staff?: string | null
          closed_at?: string | null
          company_id?: string
          created_at?: string
          created_by?: string
          description?: string | null
          event_log?: Json
          freelancer_hours?: number | null
          freelancer_name?: string | null
          freelancer_rate?: number | null
          id?: string
          issue?: string
          labour_cost?: number
          labour_type?: string
          linked_pos?: string[]
          parts?: Json
          priority?: string
          serial_number?: string
          service_type?: string
          status?: string
          total_cost?: number
          truck_id?: string
          updated_at?: string
          vat?: number
        }
        Relationships: [
          {
            foreignKeyName: "job_cards_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "client_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_cards_truck_id_fkey"
            columns: ["truck_id"]
            isOneToOne: false
            referencedRelation: "trucks"
            referencedColumns: ["id"]
          },
        ]
      }
      loading_orders: {
        Row: {
          cargo: string
          client_name: string
          company_id: string
          created_at: string
          created_by: string
          id: string
          order_date: string
          order_number: string
          route: string
          status: string
          tonnage: number
          truck_ids: string[]
          updated_at: string
        }
        Insert: {
          cargo: string
          client_name: string
          company_id: string
          created_at?: string
          created_by?: string
          id?: string
          order_date: string
          order_number: string
          route: string
          status?: string
          tonnage?: number
          truck_ids?: string[]
          updated_at?: string
        }
        Update: {
          cargo?: string
          client_name?: string
          company_id?: string
          created_at?: string
          created_by?: string
          id?: string
          order_date?: string
          order_number?: string
          route?: string
          status?: string
          tonnage?: number
          truck_ids?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loading_orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "client_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_countries: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      platform_integrations: {
        Row: {
          category: string
          created_at: string
          id: string
          name: string
          status: string
          updated_at: string
          usage_info: string
        }
        Insert: {
          category?: string
          created_at?: string
          id?: string
          name: string
          status?: string
          updated_at?: string
          usage_info?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          name?: string
          status?: string
          updated_at?: string
          usage_info?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_status: string
          brand_color: string
          company_name: string
          created_at: string
          email: string | null
          fleet_prefix: string
          id: string
          is_onboarded: boolean
          updated_at: string
          user_id: string
          user_name: string
        }
        Insert: {
          account_status?: string
          brand_color?: string
          company_name?: string
          created_at?: string
          email?: string | null
          fleet_prefix?: string
          id?: string
          is_onboarded?: boolean
          updated_at?: string
          user_id: string
          user_name?: string
        }
        Update: {
          account_status?: string
          brand_color?: string
          company_name?: string
          created_at?: string
          email?: string | null
          fleet_prefix?: string
          id?: string
          is_onboarded?: boolean
          updated_at?: string
          user_id?: string
          user_name?: string
        }
        Relationships: []
      }
      trucks: {
        Row: {
          alternator_serial: string | null
          cargo: string | null
          client_name: string | null
          company_id: string
          condition: string
          created_at: string
          current_route: string | null
          eta: string | null
          expenses: number
          fuel_level: number
          id: string
          image_index: number
          injector_serial: string | null
          internal_id: string
          job_cards_count: number
          last_repair: string | null
          make: string
          mileage: string
          model: string
          next_service: string | null
          open_pos: number
          plate: string
          return_empty: boolean
          revenue: number
          status: string
          step_index: number
          tonnage: number
          trips_count: number
          turbo_serial: string | null
          tyre_serial: string | null
          updated_at: string
          year: number
        }
        Insert: {
          alternator_serial?: string | null
          cargo?: string | null
          client_name?: string | null
          company_id: string
          condition?: string
          created_at?: string
          current_route?: string | null
          eta?: string | null
          expenses?: number
          fuel_level?: number
          id?: string
          image_index?: number
          injector_serial?: string | null
          internal_id: string
          job_cards_count?: number
          last_repair?: string | null
          make: string
          mileage?: string
          model: string
          next_service?: string | null
          open_pos?: number
          plate: string
          return_empty?: boolean
          revenue?: number
          status?: string
          step_index?: number
          tonnage?: number
          trips_count?: number
          turbo_serial?: string | null
          tyre_serial?: string | null
          updated_at?: string
          year?: number
        }
        Update: {
          alternator_serial?: string | null
          cargo?: string | null
          client_name?: string | null
          company_id?: string
          condition?: string
          created_at?: string
          current_route?: string | null
          eta?: string | null
          expenses?: number
          fuel_level?: number
          id?: string
          image_index?: number
          injector_serial?: string | null
          internal_id?: string
          job_cards_count?: number
          last_repair?: string | null
          make?: string
          mileage?: string
          model?: string
          next_service?: string | null
          open_pos?: number
          plate?: string
          return_empty?: boolean
          revenue?: number
          status?: string
          step_index?: number
          tonnage?: number
          trips_count?: number
          turbo_serial?: string | null
          tyre_serial?: string | null
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "trucks_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "client_companies"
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "director"
        | "transport_manager"
        | "accountant"
        | "workshop_staff"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: [
        "admin",
        "director",
        "transport_manager",
        "accountant",
        "workshop_staff",
      ],
    },
  },
} as const
