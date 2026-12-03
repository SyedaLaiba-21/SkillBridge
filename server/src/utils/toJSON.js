// Shared JSON shape: expose `id`, hide `_id`, `__v` and password hashes.
export default function applyJSON(schema) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = ret._id?.toString()
      delete ret._id
      delete ret.password
      delete ret.nameKey
      return ret
    }
  })
}
