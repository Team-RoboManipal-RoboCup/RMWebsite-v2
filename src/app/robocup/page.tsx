import { redirect } from "next/navigation";

export default function RoboCupRedirectPage(): never {
	redirect("/competitions");
}
