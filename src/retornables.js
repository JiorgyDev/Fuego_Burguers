// Gaseosas en botella retornable: solo se venden en el local (el cliente de la web no se las puede llevar).
// El empleado las ve siempre; el cliente de la web no.
export const esRetornable = p => /^gaseosa (personal|popular)/i.test(p.name || '')