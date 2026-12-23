/** Use the competition and role wording already verified in the published records. */
export function competitionFamily(value: string): string {
  if (value === "Lancashire Section Principal Tournament") return "Lancashire Section Principal Tournament (wartime)";
  if (/^(European Cup Winners’ Cup|Cup Winners’ Cup)( |$)/.test(value)) return "Cup Winners’ Cup";
  if (/^(European Cup|Champions League)( |$)/.test(value)) return "European Cup / Champions League";
  if (/^(UEFA Cup|Europa League)( |$)/.test(value)) return "UEFA Cup / Europa League";
  if (/^(European Super Cup|UEFA Super Cup)(,| |$)/.test(value)) return "European Super Cup";
  if (/^(Charity Shield|Community Shield)$/.test(value)) return "Charity / Community Shield";
  return ["FA Cup", "League Cup", "Inter-Cities Fairs Cup", "FIFA Club World Cup"]
    .find(label => value.startsWith(label + " ") || value === label) ?? value;
}

export function biographyRoles(role: string | undefined, slug: string, firstTeamManager = false): string[] {
  // Liddell's approved portrait explicitly describes his wing and central attacking roles.
  if (!role) return slug === "billy-liddell" ? ["Forward"] : firstTeamManager ? ["Manager"] : ["Other / unspecified"];
  const groups = [];
  if (/goalkeeper/i.test(role)) groups.push("Goalkeeper");
  if (/defender|full-back|left-back|right-back|centre-back|centre-half/i.test(role)) groups.push("Defender");
  if (/midfielder|inside-right and right-half|half-back|left-half|right-half/i.test(role)) groups.push("Midfielder");
  if (/forward|winger|inside-right|inside-left|outside-left/i.test(role)) groups.push("Forward");
  if (/reserve team manager/i.test(role)) groups.push("Reserve-team manager");
  if (firstTeamManager || (/manager/i.test(role) && !/reserve team manager/i.test(role))) groups.push("Manager");
  if (/utility player/i.test(role)) groups.push("Utility player");
  return groups.length ? groups : ["Other / unspecified"];
}

export function biographySurname(name: string): string {
  if (name === "Ian St John") return "St John";
  return name.trim().split(/\s+/).at(-1) ?? name;
}

export function surnameInitial(surname: string): string {
  return surname.normalize("NFD").replace(/\p{Diacritic}/gu, "").charAt(0).toUpperCase();
}
