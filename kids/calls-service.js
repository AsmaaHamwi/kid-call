import createSupabaseClient from "../utils/create-supabase-client.js";
import AppError from "../utils/app-error.js";

export async function findConfirmedKid(kidId) {
    const client = await createSupabaseClient();

    const { data, error } = await client
        .from("kids")
        .select("id")
        .eq("id", kidId)
        .eq("is_confirmed", true)
        .maybeSingle();

    if (error) {
        throw new AppError("Failed while fetching kid", 500, error);
    }

    return data;
}

export async function registerCall({ userId, kidId }) {
    const client = await createSupabaseClient();
    const occurredAt = new Date().toISOString();

    const record = { user_id: userId, kid_id: kidId, timestamp: occurredAt };

    const activeInsert = await client.from("calls").insert(record).select().single();
    if (activeInsert.error) {
        throw new AppError("Failed while registering the call", 500, activeInsert.error);
    }

    const logInsert = await client.from("call_logs").insert(record);
    if (logInsert.error) {
        throw new AppError("Failed while writing call history", 500, logInsert.error);
    }

    return activeInsert.data;
}

export async function markKidConfirmed(kidId) {
    const client = await createSupabaseClient();

    const { data, error } = await client
        .from("kids")
        .update({ is_confirmed: true })
        .eq("id", kidId)
        .select()
        .maybeSingle();

    if (error) {
        throw new AppError("Failed while confirming kid", 500, error);
    }

    return data;
}
