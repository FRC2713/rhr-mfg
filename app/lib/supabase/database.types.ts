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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      equipment: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          documentation_url: string | null
          id: string
          image_urls: Json | null
          location: string | null
          name: string
          status: string | null
          team_id: string | null
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          documentation_url?: string | null
          id: string
          image_urls?: Json | null
          location?: string | null
          name: string
          status?: string | null
          team_id?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          documentation_url?: string | null
          id?: string
          image_urls?: Json | null
          location?: string | null
          name?: string
          status?: string | null
          team_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "equipment_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment_processes: {
        Row: {
          equipment_id: string
          process_id: string
          team_id: string | null
        }
        Insert: {
          equipment_id: string
          process_id: string
          team_id?: string | null
        }
        Update: {
          equipment_id?: string
          process_id?: string
          team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "equipment_processes_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_processes_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "processes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_processes_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      kanban_card_processes: {
        Row: {
          card_id: string
          process_id: string
          team_id: string | null
        }
        Insert: {
          card_id: string
          process_id: string
          team_id?: string | null
        }
        Update: {
          card_id?: string
          process_id?: string
          team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kanban_card_processes_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "kanban_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kanban_card_processes_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "processes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kanban_card_processes_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      kanban_cards: {
        Row: {
          assignee: string | null
          column_id: string
          content: string | null
          created_by: string | null
          date_created: string | null
          date_updated: string | null
          due_date: string | null
          id: string
          image_url: string | null
          machine: string | null
          onshape_document_id: string | null
          onshape_element_id: string | null
          onshape_instance_id: string | null
          onshape_instance_type: string | null
          onshape_part_id: string | null
          onshape_version_id: string | null
          quantity_per_robot: number | null
          quantity_to_make: number | null
          team_id: string | null
          title: string
        }
        Insert: {
          assignee?: string | null
          column_id: string
          content?: string | null
          created_by?: string | null
          date_created?: string | null
          date_updated?: string | null
          due_date?: string | null
          id: string
          image_url?: string | null
          machine?: string | null
          onshape_document_id?: string | null
          onshape_element_id?: string | null
          onshape_instance_id?: string | null
          onshape_instance_type?: string | null
          onshape_part_id?: string | null
          onshape_version_id?: string | null
          quantity_per_robot?: number | null
          quantity_to_make?: number | null
          team_id?: string | null
          title: string
        }
        Update: {
          assignee?: string | null
          column_id?: string
          content?: string | null
          created_by?: string | null
          date_created?: string | null
          date_updated?: string | null
          due_date?: string | null
          id?: string
          image_url?: string | null
          machine?: string | null
          onshape_document_id?: string | null
          onshape_element_id?: string | null
          onshape_instance_id?: string | null
          onshape_instance_type?: string | null
          onshape_part_id?: string | null
          onshape_version_id?: string | null
          quantity_per_robot?: number | null
          quantity_to_make?: number | null
          team_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "kanban_cards_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      kanban_config: {
        Row: {
          columns: Json
          id: string
          team_id: string | null
        }
        Insert: {
          columns?: Json
          id: string
          team_id?: string | null
        }
        Update: {
          columns?: Json
          id?: string
          team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kanban_config_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      part_thumbnails: {
        Row: {
          created_at: string | null
          document_id: string
          element_id: string
          instance_id: string
          instance_type: string
          part_id: string
          source_url: string | null
          storage_path: string
          team_id: string | null
        }
        Insert: {
          created_at?: string | null
          document_id: string
          element_id: string
          instance_id: string
          instance_type: string
          part_id: string
          source_url?: string | null
          storage_path: string
          team_id?: string | null
        }
        Update: {
          created_at?: string | null
          document_id?: string
          element_id?: string
          instance_id?: string
          instance_type?: string
          part_id?: string
          source_url?: string | null
          storage_path?: string
          team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "part_thumbnails_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      processes: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
          team_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id: string
          name: string
          team_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          team_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "processes_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string | null
          frc_team_number: number
          id: string
          invite_code: string
          name: string
          owner_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          frc_team_number: number
          id?: string
          invite_code: string
          name: string
          owner_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          frc_team_number?: number
          id?: string
          invite_code?: string
          name?: string
          owner_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      users: {
        Row: {
          created_at: string | null
          name: string | null
          onshape_user_id: string
          supabase_auth_id: string | null
          team_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          name?: string | null
          onshape_user_id: string
          supabase_auth_id?: string | null
          team_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          name?: string | null
          onshape_user_id?: string
          supabase_auth_id?: string | null
          team_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_my_team_id: { Args: never; Returns: string }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

// ============================================================
// Legacy helper types — used throughout the codebase
// ============================================================

export interface KanbanColumnConfig {
  id: string;
  title: string;
  position: number;
}

type PublicTables = Database["public"]["Tables"];

export type KanbanCardRow = PublicTables["kanban_cards"]["Row"];
export type KanbanCardInsert = PublicTables["kanban_cards"]["Insert"];
export type KanbanCardUpdate = PublicTables["kanban_cards"]["Update"];

export type KanbanConfigRow = PublicTables["kanban_config"]["Row"];
export type KanbanConfigInsert = PublicTables["kanban_config"]["Insert"];

export type UserRow = PublicTables["users"]["Row"];
export type UserInsert = PublicTables["users"]["Insert"];
export type UserUpdate = PublicTables["users"]["Update"];

export type TeamRow = PublicTables["teams"]["Row"];
export type TeamInsert = PublicTables["teams"]["Insert"];
export type TeamUpdate = PublicTables["teams"]["Update"];

export type EquipmentRow = PublicTables["equipment"]["Row"];
export type EquipmentInsert = PublicTables["equipment"]["Insert"];
export type EquipmentUpdate = PublicTables["equipment"]["Update"];

export type ProcessRow = PublicTables["processes"]["Row"];
export type ProcessInsert = PublicTables["processes"]["Insert"];
export type ProcessUpdate = PublicTables["processes"]["Update"];

export type EquipmentProcessRow = PublicTables["equipment_processes"]["Row"];
export type EquipmentProcessInsert = PublicTables["equipment_processes"]["Insert"];

export type KanbanCardProcessRow = PublicTables["kanban_card_processes"]["Row"];
export type KanbanCardProcessInsert = PublicTables["kanban_card_processes"]["Insert"];

export type PartThumbnailRow = PublicTables["part_thumbnails"]["Row"];
export type PartThumbnailInsert = PublicTables["part_thumbnails"]["Insert"];
export type PartThumbnailUpdate = PublicTables["part_thumbnails"]["Update"];
