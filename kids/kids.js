import AppError from "../utils/app-error.js";
import createSupabaseClient from "../utils/create-supabase-client.js";
import { findConfirmedKid, registerCall, markKidConfirmed } from "./calls-service.js";

export async function addKid(req, res, next) {
    const full_name = req.body.full_name;
    const user_id = req.body.user_id ?? req.user.id;
    const classroom = req.body.classroom;
    const is_confirmed = req.user.role === 'admin';

    const client = await createSupabaseClient();

    const {error} = await client.from('kids').insert({
        full_name,
        user_id,
        classroom,
        is_confirmed
    });

    if(error){
        throw new AppError("Could not add kid", 500, error);
    }

    return res.sendStatus(200);
}

export async function getKidsOf(req, res, next) {
    const client = await createSupabaseClient();
    const user_id = req.params.id;

    const { data, error } = await client.from("kids").select("*").eq("user_id", user_id);

    if(error){
        throw new AppError("Could not getting kids", 500, error);
    }

    res.send(data);
}

export async function getAllKids(req, res, next) {
    if(req.user.role !== 'admin') {
        throw new AppError("You are not allowed to access this resource", 403, error);
    }

    const client = await createSupabaseClient();

    const { data, error } = await client.from("kids").select("*");

    if(error){
        throw new AppError("Could not getting all kids", 500, error);
    }

    res.send(data);
}

function ensureAdmin(req) {
    if (req.user.role !== "admin") {
        throw new AppError("Admin role is required for this action", 403);
    }
}

export async function callKid(req, res, next) {
    const kidId = Number(req.params.id);

    const kid = await findConfirmedKid(kidId);
    if (!kid) {
        throw new AppError("No confirmed kid matches this id", 404);
    }

    const call = await registerCall({ userId: req.user.id, kidId });

    return res.json({ ok: true, call });
}

export async function confirmKid(req, res, next) {
    ensureAdmin(req);

    const updated = await markKidConfirmed(Number(req.params.id));
    if (!updated) {
        throw new AppError("No kid matches this id", 404);
    }

    return res.json({ ok: true, kid: updated });
}