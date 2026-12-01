import { supabase } from './supabase.js'

function mapTxFromDb(row) {
  return {
    id: row.id,
    merchant: row.merchant,
    amount: Number(row.amount) || 0,
    type: row.type,
    date: row.date,
    category: row.category,
    paymentMethod: row.payment_method,
    status: row.status,
    source: row.source || 'manual',
    note: row.note || '',
    relatedId: row.related_id || undefined,
  }
}

export async function fetchWorkspaceData(userId) {
  if (!supabase || !userId) throw new Error('Not authenticated')

  const [
    profileRes,
    txRes,
    budgetRes,
    catBudgetRes,
    goalsRes,
    recurringRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('transactions').select('*').eq('user_id', userId).order('date', { ascending: false }).order('created_at', { ascending: false }),
    supabase.from('budgets').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('category_budgets').select('*').eq('user_id', userId),
    supabase.from('goals').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('recurring').select('*').eq('user_id', userId).order('next_date', { ascending: true }),
  ])

  if (txRes.error) throw txRes.error
  if (budgetRes.error) throw budgetRes.error
  if (catBudgetRes.error) throw catBudgetRes.error
  if (goalsRes.error) throw goalsRes.error
  if (recurringRes.error) throw recurringRes.error

  return {
    profile: profileRes.data || null,
    transactions: (txRes.data || []).map(mapTxFromDb),
    budgets: {
      monthlyTotal: Number(budgetRes.data?.monthly_total ?? 30000),
      categories: (catBudgetRes.data || []).map((c) => ({
        id: c.id,
        category: c.category,
        limit: Number(c.limit_amount) || 0,
      })),
    },
    goals: (goalsRes.data || []).map((g) => ({
      id: g.id,
      name: g.name,
      saved: Number(g.saved) || 0,
      target: Number(g.target) || 0,
    })),
    recurring: (recurringRes.data || []).map((r) => ({
      id: r.id,
      merchant: r.merchant,
      amount: r.amount !== null ? Number(r.amount) : null,
      category: r.category,
      paymentMethod: r.payment_method,
      frequency: r.frequency,
      nextDate: r.next_date,
      variable: Boolean(r.variable),
    })),
  }
}

export async function insertTransaction(userId, item) {
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: userId,
      merchant: item.merchant,
      amount: item.amount,
      type: item.type || 'expense',
      date: item.date,
      category: item.category || 'Other',
      payment_method: item.paymentMethod || 'UPI',
      status: item.status || 'confirmed',
      source: item.source || 'manual',
      note: item.note || '',
      related_id: item.relatedId || null,
    })
    .select()
    .single()

  if (error) throw error
  return mapTxFromDb(data)
}

export async function updateTransactionRow(userId, id, patch) {
  const dbPatch = {}
  if (patch.merchant !== undefined) dbPatch.merchant = patch.merchant
  if (patch.amount !== undefined) dbPatch.amount = patch.amount
  if (patch.type !== undefined) dbPatch.type = patch.type
  if (patch.date !== undefined) dbPatch.date = patch.date
  if (patch.category !== undefined) dbPatch.category = patch.category
  if (patch.paymentMethod !== undefined) dbPatch.payment_method = patch.paymentMethod
  if (patch.status !== undefined) dbPatch.status = patch.status
  if (patch.note !== undefined) dbPatch.note = patch.note

  const { data, error } = await supabase
    .from('transactions')
    .update(dbPatch)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return mapTxFromDb(data)
}

export async function saveBudgetLimits(userId, nextBudgets) {
  const { error: budgetErr } = await supabase
    .from('budgets')
    .upsert({ user_id: userId, monthly_total: nextBudgets.monthlyTotal }, { onConflict: 'user_id' })

  if (budgetErr) throw budgetErr

  if (nextBudgets.categories?.length) {
    const rows = nextBudgets.categories.map((c) => ({
      user_id: userId,
      category: c.category,
      limit_amount: c.limit,
    }))
    const { error: catErr } = await supabase
      .from('category_budgets')
      .upsert(rows, { onConflict: 'user_id,category' })
    if (catErr) throw catErr
  }
}

export async function insertGoal(userId, goal) {
  const { data, error } = await supabase
    .from('goals')
    .insert({
      user_id: userId,
      name: goal.name,
      saved: goal.saved || 0,
      target: goal.target || 0,
    })
    .select()
    .single()

  if (error) throw error
  return {
    id: data.id,
    name: data.name,
    saved: Number(data.saved) || 0,
    target: Number(data.target) || 0,
  }
}

export async function deleteTransactionRow(userId, id) {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
  if (error) throw error
}

export async function saveCustomCategories(userId, categories) {
  const { error } = await supabase
    .from('profiles')
    .update({ custom_categories: categories })
    .eq('id', userId)
  if (error) throw error
}

export async function fetchUdhaar(userId) {
  const { data, error } = await supabase
    .from('people_ledger')
    .select('*')
    .eq('user_id', userId)
    .order('settled', { ascending: true })
    .order('date', { ascending: false })
  if (error) throw error
  return (data || []).map((row) => ({
    id: row.id,
    personName: row.person_name,
    amount: Number(row.amount) || 0,
    direction: row.direction,
    note: row.note || '',
    date: row.date,
    settled: Boolean(row.settled),
  }))
}

export async function insertUdhaar(userId, entry) {
  const { data, error } = await supabase
    .from('people_ledger')
    .insert({
      user_id: userId,
      person_name: entry.personName,
      amount: entry.amount,
      direction: entry.direction,
      note: entry.note || '',
      date: entry.date,
      settled: false,
    })
    .select()
    .single()
  if (error) throw error
  return {
    id: data.id,
    personName: data.person_name,
    amount: Number(data.amount) || 0,
    direction: data.direction,
    note: data.note || '',
    date: data.date,
    settled: Boolean(data.settled),
  }
}

export async function toggleUdhaarSettled(userId, id, settled) {
  const { error } = await supabase
    .from('people_ledger')
    .update({ settled })
    .eq('id', id)
    .eq('user_id', userId)
  if (error) throw error
}

export async function deleteUdhaarRow(userId, id) {
  const { error } = await supabase
    .from('people_ledger')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
  if (error) throw error
}

export async function clearUserFinancialData(userId) {
  const [t, cb, g, r] = await Promise.all([
    supabase.from('transactions').delete().eq('user_id', userId),
    supabase.from('category_budgets').delete().eq('user_id', userId),
    supabase.from('goals').delete().eq('user_id', userId),
    supabase.from('recurring').delete().eq('user_id', userId),
  ])
  if (t.error) throw t.error
  if (cb.error) throw cb.error
  if (g.error) throw g.error
  if (r.error) throw r.error

  await supabase
    .from('budgets')
    .upsert({ user_id: userId, monthly_total: 30000 }, { onConflict: 'user_id' })
}
