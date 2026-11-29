import { redirect } from "next/navigation";

// O Bilbo virou Kairós na tela: o link antigo leva pra /kairos.
export default function Page() {
  redirect("/kairos");
}
