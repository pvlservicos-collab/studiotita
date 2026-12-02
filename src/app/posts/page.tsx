import { redirect } from "next/navigation";

// a aba Posts virou a Biblioteca, igual ao App do Aluno
export default function Page() {
  redirect("/biblioteca");
}
