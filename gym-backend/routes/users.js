import express from 'express';
import dotenv from 'dotenv';
import pool from '../db/pool.js';
import { getUserId } from '../utils/user.js';
import { authenticateToken } from '../middleware/authenticateToken.js';

dotenv.config();
const router = express.Router();

router.get('/:username/split-day', async (req, res) => {
    console.log('Received request for day of user split');
    const { username } = req.params;

    try {
        console.log('Checking for day of user split');
        const userId = await getUserId(username);

        const splitDayQuery = await pool.query(`SELECT current_split_day FROM users WHERE id = $1`, [userId]);

        if (splitDayQuery.rows.length === 0) return res.status(404).json({ error: 'Split day not found' });
        return res.status(200).json({splitDay: splitDayQuery.rows[0].current_split_day});
    } catch (error) {
        return res.status(500).json({error: error.message});
    }
});

router.get('/:username/splits', async(req, res) => {
    console.log('Received request for user split');
    const { username } = req.params;

    try {
        //Get ID of user
        console.log('Checking for user ID in user table')
        const userQuery = await pool.query(`SELECT id FROM users WHERE username = $1`, [username]);
        if (userQuery.rows.length === 0) throw new Error('Username not found');
        const userId = userQuery.rows[0].id;

        console.log('Getting split details');
        //Get split details
        const splitQuery = await pool.query(
            `WITH split_days AS (
                SELECT 
                    sw.split_id,
                    jsonb_agg(
                        jsonb_build_object(
                            'workoutId', sw.workout_id,
                            'workoutName', w.workout_name,
                            'dayIndex', sw.day_index,
                            'restDay', sw.is_rest_day
                        )
                        ORDER BY sw.day_index
                    ) AS workouts
                FROM split_workouts sw
                LEFT JOIN workout_templates w ON sw.workout_id = w.id
                GROUP BY sw.split_id
            ),
            user_splits_data AS (
                SELECT 
                    s.split_id, 
                    s.split_name, 
                    (s.split_id = u.active_split) AS is_active, 
                    COALESCE(sd.workouts, '[]'::jsonb) AS workouts
                FROM users u
                JOIN users_splits us ON u.id = us.user_id
                JOIN splits s ON us.split_id = s.split_id
                LEFT JOIN split_days sd ON sd.split_id = s.split_id
                WHERE u.id = $1
            )
            SELECT jsonb_build_object(
                'splits',
                jsonb_agg(
                    jsonb_build_object(
                        'splitId', split_id,
                        'splitName', split_name,
                        'isActive', is_active,
                        'workouts', workouts
                    )
                )
            ) AS result
            FROM user_splits_data`,
            [userId]
        );

        if(splitQuery.rows.length === 0) return res.status(404).json({ error: 'No splits found' });

        console.log(splitQuery.rows[0].result.splits);

        return res.status(200).json({
            splits: splitQuery.rows[0].result.splits,
        });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            error: error.message
        });
    }
});

// <------- ACCOUNT FETCH/EDIT -------->

router.get('/me', authenticateToken, async(req, res) => {
    try {
        const { rows } = await pool.query(
            `SELECT 
                username,
                name,
                workout_streak AS "streak",
                best_streak AS "bestStreak",
                weight::float8 AS "bodyWeight",
                weight_unit AS "weightUnit",
                show_prtl_reps AS "showPrtl",
                show_astd_reps AS "showAstd",
                show_rir AS "showRir",
                show_rpe AS "showRpe",
                rec_question AS "recoveryQuestion"
            FROM users
            WHERE id = $1
            `, [req.user.id]
        );

        if (rows.length === 0) return res.status(404).json({ error: 'User not found'});
        return res.status(200).json(rows[0]);
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ error: 'Failed to load user' })
    }
})

router.patch('/edit', authenticateToken, async(req, res) => {
    const userId = req.user.id;

    const ALLOWED_COLUMNS = [
        'name',
        'weight',
        'show_prtl_reps',
        'show_astd_reps',
        'show_rir',
        'show_rpe'
    ];

    const entries = Object.entries(req.body).filter(([key]) => ALLOWED_COLUMNS.includes(key));
    if (entries.length === 0) return res.status(400).json({error: 'No valid fields to update'});

    const columns = entries.map(([key], i) => `${key} = $${i + 1}`).join(', ');
    const values = entries.map(([_, value]) => value);

    try {
        await pool.query(
            `UPDATE users
            SET ${columns}
            WHERE id = $${entries.length + 1}
            `, [
                ...values,
                userId
            ]
        );
        return res.sendStatus(204);
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ error: 'Failed to update account' });
    }
});

router.post('/delete', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        await pool.query(
            `DELETE FROM users WHERE id = $1`, [userId]
        );

        return res.status(200).json({message: 'Account Deleted'});
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ error: 'Failed to delete account' })
    }
})

// <------ PROFILE DATA -------->

router.get('/me/showcase', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        const { rows } = await pool.query(
            `SELECT
                e.name AS "exerciseName",
                pr.weight AS "weight",
                pr.date_set AS "dateSet",
                pr.id AS "id",
                pr.showcase_slot AS "showcaseSlot",
                'pr'::text AS "showcaseType"
            FROM users_prs pr
            LEFT JOIN exercises e on pr.exercise_id = e.id
            WHERE pr.user_id = $1
            AND pr.showcase_slot IS NOT NULL
            ORDER BY pr.showcase_slot
            `, [userId]
        );

        console.log(rows);

        return res.status(200).json({prList: rows})
    } catch (error) {
        console.error(error);
        return res.status(500).json({error: 'Error loading PRs'})
    }
});

router.get(`/me/prs`, authenticateToken, async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize) || 1));
    const offset = (page - 1) * pageSize;
    const userId = req.user.id;

    try {
        const totalPrs = await pool.query(
            `SELECT COUNT(*) FROM users_prs WHERE user_id =$1 AND showcase_slot IS NULL`, [userId]
        );
        if (totalPrs.rows.length === 0 || totalPrs.rows.count === '0') return res.status(200).json({message: 'No PRs recorded'});

        const { rows } = await pool.query(
            `SELECT e.name AS "exerciseName",
            pr.weight AS "weight",
            pr.date_set AS "dateSet",
            pr.id AS "id"
            FROM users_prs pr
            LEFT JOIN exercises e on pr.exercise_id = e.id
            WHERE pr.user_id = $1
            AND pr.showcase_slot IS NULL
            ORDER BY date_set DESC, id DESC
            LIMIT $2 OFFSET $3
            `, [userId, pageSize, offset]
        );

        if (rows.length === 0) return res.status(200).json({message: 'All recorded PRs already in showcase'});
        const total = parseInt(totalPrs.rows[0].count, 10);

        return res.status(200).json({ 
            total: total,
            totalPages: Math.ceil(total/pageSize), 
            prList: rows 
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error loading PRs' });
    }
});

router.patch('/me/update-showcase/pr', authenticateToken, async (req, res) => {
    const userId = req.user.id;
    const { slot, id } = req.body;

    if (!Number.isInteger(slot) || slot < 0 || slot > 2) return res.status(400).json({ error: 'Showcase slot must be 0, 1 or 2'});
    if (!id) return res.status(400).json({ error: 'PR id is required'});

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const { rows: [{ count }]} = await client.query(
            `SELECT count(*)::int AS count
            FROM users_prs
            WHERE user_id = $1
            AND showcase_slot IS NOT NULL`,
            [userId]
        );

        if (slot !== count) {
            await client.query('ROLLBACK');
            return res.status(409).json({ error: `PR showcase slot ${slot} is no longer available`})
        }

        const { rowCount} = await client.query(
            `UPDATE users_prs
            SET showcase_slot = $1
            WHERE user_id = $2
            AND id = $3
            AND showcase_slot IS NULL
            `, [slot, userId, id]
        );

        if (rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'PR not found' })
        }
        await client.query('COMMIT');
        return res.status(200).json({message: 'Showcase updated'});
    } catch (error) {
        await client.query('ROLLBACK');
        if (error.code === '23505') return res.status(409).json({ error: 'That slot is no longer available' });
        console.error(error);
        return res.status(500).json({ error: 'Failed to update showcase' });
    } finally {
        client.release();
    }
});

router.patch(`/me/clear-showcase-entry/pr`, authenticateToken, async (req, res) => {
    const userId = req.user.id;
    const { slot } = req.body;
    
    try {
        await pool.query(
            `UPDATE users_prs
            SET showcase_slot = CASE
                WHEN showcase_slot = $2 THEN NULL
                ELSE showcase_slot - 1
            END
            WHERE user_id = $1
            AND showcase_slot >= $2
            `, [userId, slot]
        );
        return res.status(200).json({ message: 'Removed showcase entry.'});
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Failed to remove showcase entry.' })
    }
});

router.patch(`/me/update-showcase/reorder/:showcaseType`, authenticateToken, async (req, res) => {
    const userId = req.user.id;
    const { showcaseType } = req.params;
    const { ids } = req.body;

    //Will have badges showcase type added in future update
    if (showcaseType !== 'pr') {
        return res.status(400).json({ error: 'Unsupported showcase type' });
    }

    if (
        !Array.isArray(ids) ||
        ids.length > 3 ||
        ids.some(id => typeof id !== 'string' && typeof id !== 'number') ||
        new Set(ids.map(String)).size !== ids.length
    ) return res.status(400).json({ error: 'PRs must be a list of up to 3 unique entries.'})

    const idStrings = ids.map(String);

    const client = await pool.connect();
    try {
        console.log('reordering');
        await client.query('BEGIN');

        //REMINDER: this line prevents other queries concurrently updating matching user or FK on matching user such as their PRs
        await client.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [userId]);

        //Check all submitted PRs from frontend are found in db for the user
        const { rows: [{ count }] } = await client.query(
            `SELECT count(*)::int AS count
            FROM users_prs
            WHERE user_id = $1 AND id::text = ANY($2::text[])`,
            [userId, idStrings]
        );
        if (count !== idStrings.length) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'Submitted PRs not all found.'})
        }

        //Ensure there are no PRs in DB which aren't included in the submitted list from frontend
        const { rows: [{ missing }] } = await client.query(
            `SELECT count(*)::int AS missing
            FROM users_prs
            WHERE user_id = $1
            AND showcase_slot IS NOT NULL
            AND NOT (id::text = ANY($2::text[]))`,
            [userId, idStrings]
        );
        if (missing > 0) {
            await client.query('ROLLBACK');
            return res.status(409).json({ error: 'Showcase has changed, please refresh.'});
        }

        await client.query(
            `UPDATE users_prs p
            SET showcase_slot = (v.ord - 1)::smallint
            FROM unnest($2::text[]) WITH ORDINALITY AS v(id, ord)
            WHERE p.id::text = v.id
            AND p.user_id = $1`,
            [userId, idStrings]
        );

        await client.query('COMMIT');

        console.log('reordered');
        return res.status(200).json({ message: 'Showcase Updated'});
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error)
        return res.status(500).json({ error: 'Failed to update showcase order' })
    } finally {
        client.release();
    }
})

export default router;