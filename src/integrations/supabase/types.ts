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
      account_suspensions: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_suspensions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          banners_on: boolean
          head_office_phone: string | null
          id: number
          live_board: NonNullable<Json>
          match_megas: NonNullable<Json>
          pay_phone: string | null
          updated_at: string
          upi_ids: string[]
          usdt_addresses: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          banners_on?: boolean
          head_office_phone?: string | null
          id?: number
          live_board?: NonNullable<Json>
          match_megas?: NonNullable<Json>
          pay_phone?: string | null
          updated_at?: string
          upi_ids?: string[]
          usdt_addresses?: NonNullable<Json>
        }
        Update: {
          banners_on?: boolean
          head_office_phone?: string | null
          id?: number
          live_board?: NonNullable<Json>
          match_megas?: NonNullable<Json>
          pay_phone?: string | null
          updated_at?: string
          upi_ids?: string[]
          usdt_addresses?: NonNullable<Json>
        }
        Relationships: []
      }
      casino_rounds: {
        Row: {
          bet: number
          created_at: string
          game: string
          id: string
          mines: number[] | null
          multiplier: number
          opened: number[]
          payout: number
          result: Json | null
          settled_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bet: number
          created_at?: string
          game: string
          id?: string
          mines?: number[] | null
          multiplier?: number
          opened?: number[]
          payout?: number
          result?: Json | null
          settled_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          bet?: number
          created_at?: string
          game?: string
          id?: string
          mines?: number[] | null
          multiplier?: number
          opened?: number[]
          payout?: number
          result?: Json | null
          settled_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "casino_rounds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contest_entry_receipts: {
        Row: {
          amount: number
          contest_id: string
          created_at: string
          id: string
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          contest_id: string
          created_at?: string
          id?: string
          team_id: string
          user_id: string
        }
        Update: {
          amount?: number
          contest_id?: string
          created_at?: string
          id?: string
          team_id?: string
          user_id?: string
        }
        Relationships: []
      }
      fantasy_teams: {
        Row: {
          created_at: string
          entry: NonNullable<Json>
          id: string
          match: NonNullable<Json>
          match_key: string
          provider_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry: NonNullable<Json>
          id?: string
          match: NonNullable<Json>
          match_key: string
          provider_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          entry?: NonNullable<Json>
          id?: string
          match?: NonNullable<Json>
          match_key?: string
          provider_id?: string
          user_id?: string
        }
        Relationships: []
      }
      legacy_profiles: {
        Row: {
          balance: number
          bank_details: Json | null
          bank_set_at: string | null
          claimed_at: string | null
          claimed_by: string | null
          created_at: string
          old_id: string
          phone: string
          short_id: number | null
          user_code: string | null
          username: string | null
          withdrawable: number
        }
        ComputedFields: never
        Insert: {
          balance?: number
          bank_details?: Json | null
          bank_set_at?: string | null
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          old_id: string
          phone: string
          short_id?: number | null
          user_code?: string | null
          username?: string | null
          withdrawable?: number
        }
        Update: {
          balance?: number
          bank_details?: Json | null
          bank_set_at?: string | null
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          old_id?: string
          phone?: string
          short_id?: number | null
          user_code?: string | null
          username?: string | null
          withdrawable?: number
        }
        Relationships: []
      }
      login_otps: {
        Row: {
          attempts: number
          code_hash: string
          expires_at: string
          phone: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          expires_at: string
          phone: string
          sent_at?: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          expires_at?: string
          phone?: string
          sent_at?: string
        }
        Relationships: []
      }
      match_contests: {
        Row: {
          contest_slug: string | null
          created_at: string
          entries: NonNullable<Json>
          entry_fee: number
          final_snapshot: Json | null
          finalized_at: string | null
          id: string
          match: NonNullable<Json>
          match_key: string
          payout_config: Json | null
          private_owner_id: string | null
          private_testing: boolean
          prize: string
          provider_id: string | null
          settlement_pending: boolean
          title: string
          total_spots: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contest_slug?: string | null
          created_at?: string
          entries?: NonNullable<Json>
          entry_fee?: number
          final_snapshot?: Json | null
          finalized_at?: string | null
          id?: string
          match: NonNullable<Json>
          match_key: string
          payout_config?: Json | null
          private_owner_id?: string | null
          private_testing?: boolean
          prize?: string
          provider_id?: string | null
          settlement_pending?: boolean
          title?: string
          total_spots?: number
          updated_at?: string
        }
        Update: {
          contest_slug?: string | null
          created_at?: string
          entries?: NonNullable<Json>
          entry_fee?: number
          final_snapshot?: Json | null
          finalized_at?: string | null
          id?: string
          match?: NonNullable<Json>
          match_key?: string
          payout_config?: Json | null
          private_owner_id?: string | null
          private_testing?: boolean
          prize?: string
          provider_id?: string | null
          settlement_pending?: boolean
          title?: string
          total_spots?: number
          updated_at?: string
        }
        Relationships: []
      }
      match_posters: {
        Row: {
          created_at: string
          pair: string
          start_ms: number
          status: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pair: string
          start_ms: number
          status?: string
          url?: string | null
        }
        Update: {
          created_at?: string
          pair?: string
          start_ms?: number
          status?: string
          url?: string | null
        }
        Relationships: []
      }
      match_wins: {
        Row: {
          amount: number
          contests: number
          created_at: string
          id: string
          match: NonNullable<Json>
          teams: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          contests?: number
          created_at?: string
          id?: string
          match: NonNullable<Json>
          teams?: number
          user_id: string
        }
        Update: {
          amount?: number
          contests?: number
          created_at?: string
          id?: string
          match?: NonNullable<Json>
          teams?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_wins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_bets: {
        Row: {
          amount: number
          created_at: string
          id: string
          market_id: string
          odds: number
          payout: number
          side: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          market_id: string
          odds: number
          payout?: number
          side: string
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          market_id?: string
          odds?: number
          payout?: number
          side?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prediction_bets_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "prediction_markets"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_markets: {
        Row: {
          category: string
          created_at: string
          id: string
          kind: string
          lock_at: string
          no_odds: number
          options: Json | null
          question: string
          result: string | null
          status: string
          tour: string | null
          yes_odds: number
          yes_pct: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          kind?: string
          lock_at: string
          no_odds: number
          options?: Json | null
          question: string
          result?: string | null
          status?: string
          tour?: string | null
          yes_odds: number
          yes_pct: number
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          kind?: string
          lock_at?: string
          no_odds?: number
          options?: Json | null
          question?: string
          result?: string | null
          status?: string
          tour?: string | null
          yes_odds?: number
          yes_pct?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          balance: number
          bank_details: Json | null
          bank_set_at: string | null
          created_at: string
          id: string
          phone: string
          short_id: number
          suspended_at: string | null
          suspended_by: string | null
          suspension_reason: string | null
          user_code: string | null
          username: string | null
          withdraw_block_reason: string | null
          withdraw_blocked_at: string | null
          withdraw_reverify: Json | null
          withdraw_reverify_at: string | null
          withdraw_verify_amount: number | null
          withdrawable: number
        }
        ComputedFields: never
        Insert: {
          balance?: number
          bank_details?: Json | null
          bank_set_at?: string | null
          created_at?: string
          id: string
          phone: string
          short_id?: number
          suspended_at?: string | null
          suspended_by?: string | null
          suspension_reason?: string | null
          user_code?: string | null
          username?: string | null
          withdraw_block_reason?: string | null
          withdraw_blocked_at?: string | null
          withdraw_reverify?: Json | null
          withdraw_reverify_at?: string | null
          withdraw_verify_amount?: number | null
          withdrawable?: number
        }
        Update: {
          balance?: number
          bank_details?: Json | null
          bank_set_at?: string | null
          created_at?: string
          id?: string
          phone?: string
          short_id?: number
          suspended_at?: string | null
          suspended_by?: string | null
          suspension_reason?: string | null
          user_code?: string | null
          username?: string | null
          withdraw_block_reason?: string | null
          withdraw_blocked_at?: string | null
          withdraw_reverify?: Json | null
          withdraw_reverify_at?: string | null
          withdraw_verify_amount?: number | null
          withdrawable?: number
        }
        Relationships: []
      }
      provider_cache: {
        Row: {
          data: NonNullable<Json>
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data: NonNullable<Json>
          key: string
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          details: Json | null
          id: string
          kind: string
          method: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          details?: Json | null
          id?: string
          kind: string
          method?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          details?: Json | null
          id?: string
          kind?: string
          method?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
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
      withdrawal_notices: {
        Row: {
          amount: number
          body: string
          created_at: string
          created_by: string
          id: string
          review_by: string | null
          title: string
          transaction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          body: string
          created_at?: string
          created_by: string
          id?: string
          review_by?: string | null
          title: string
          transaction_id: string
          user_id: string
        }
        Update: {
          amount?: number
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          review_by?: string | null
          title?: string
          transaction_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawal_notices_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      reference_rank_fixtures: {
        Row: {
          created_at: string | null
          day: string | null
          finalized_at: string | null
          id: string | null
          label: string | null
          match_key: string | null
          private_owner_id: string | null
          ranks: number[] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          day?: never
          finalized_at?: string | null
          id?: string | null
          label?: never
          match_key?: string | null
          private_owner_id?: string | null
          ranks?: never
        }
        Update: {
          created_at?: string | null
          day?: never
          finalized_at?: string | null
          id?: string | null
          label?: never
          match_key?: string | null
          private_owner_id?: string | null
          ranks?: never
        }
        Relationships: []
      }
    }
    Functions: {
      admin_add_funds: {
        Args: { _amount: number; _kind: string; _short_id: number }
        Returns: string
      }
      admin_award_match: {
        Args: {
          _amount: number
          _contests: number
          _match: Json
          _short_id: number
          _teams: number
        }
        Returns: string
      }
      admin_credit_calculated_match: {
        Args: {
          _actor: string
          _amount: number
          _contests: number
          _match: Json
          _short_id: number
          _teams: number
        }
        Returns: string
      }
      admin_decide_tx: {
        Args: { _approve: boolean; _id: string }
        Returns: undefined
      }
      admin_set_account_suspension: {
        Args: { _reason: string; _suspend: boolean; _target: string }
        Returns: string
      }
      admin_set_withdraw_block: {
        Args: { _block: boolean; _reason: string; _target: string }
        Returns: string
      }
      admin_set_withdraw_verify_amount: {
        Args: { _amount: number; _target: string }
        Returns: undefined
      }
      casino_aviator_cash: { Args: { _round: string }; Returns: Json }
      casino_aviator_mult: { Args: { _ms: number }; Returns: number }
      casino_aviator_start: { Args: { _bet: number }; Returns: Json }
      casino_aviator_status: { Args: { _round: string }; Returns: Json }
      casino_chicken_cash: { Args: { _round: string }; Returns: Json }
      casino_chicken_hazards: { Args: { _d: string }; Returns: number }
      casino_chicken_multiplier: {
        Args: { _hz: number; _steps: number }
        Returns: number
      }
      casino_chicken_start: {
        Args: { _bet: number; _difficulty: string }
        Returns: Json
      }
      casino_chicken_step: { Args: { _round: string }; Returns: Json }
      casino_credit: {
        Args: { _amount: number; _uid: string }
        Returns: number
      }
      casino_debit: { Args: { _bet: number; _uid: string }; Returns: undefined }
      casino_dice: {
        Args: { _bet: number; _over: boolean; _target: number }
        Returns: Json
      }
      casino_limbo: { Args: { _bet: number; _target: number }; Returns: Json }
      casino_mines_cash: { Args: { _round: string }; Returns: Json }
      casino_mines_multiplier: {
        Args: { _mines: number; _safe: number }
        Returns: number
      }
      casino_mines_open: {
        Args: { _round: string; _tile: number }
        Returns: Json
      }
      casino_mines_start: {
        Args: { _bet: number; _count?: number }
        Returns: Json
      }
      casino_my_rounds: {
        Args: { _game?: string }
        Returns: {
          bet: number
          created_at: string
          game: string
          id: string
          multiplier: number
          payout: number
        }[]
      }
      casino_play: {
        Args: { _bet: number; _mode: string; _pick?: string; _target?: number }
        Returns: Json
      }
      casino_wheel: { Args: { _bet: number; _risk: string }; Returns: Json }
      casino_wheel_segments: { Args: { _risk: string }; Returns: number[] }
      gen_user_code: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      join_paid_contest: {
        Args: { _contest: string; _team: string }
        Returns: string
      }
      my_withdrawal_notices: { Args: Record<PropertyKey, never>; Returns: Json }
      place_prediction: {
        Args: { _amount: number; _market: string; _side: string }
        Returns: string
      }
      reconcile_frozen_match: {
        Args: { _provider: string }
        Returns: undefined
      }
      request_withdraw: {
        Args: { _amount: number; _details: Json; _user: string }
        Returns: undefined
      }
      save_contest_distributions: {
        Args: { _updates: Json }
        Returns: undefined
      }
      send_withdrawal_notice: {
        Args: {
          _body: string
          _review_by?: string
          _title: string
          _transaction_id: string
        }
        Returns: string
      }
      settle_prediction: {
        Args: { _market: string; _result: string }
        Returns: number
      }
      submit_withdraw_reverify: {
        Args: { _account: string; _ifsc: string; _name: string }
        Returns: undefined
      }
      system_credit_match_winning: {
        Args: {
          _amount: number
          _contests: number
          _match: Json
          _teams: number
          _user: string
        }
        Returns: undefined
      }
      withdrawal_notice_targets: { Args: { _phone: string }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
