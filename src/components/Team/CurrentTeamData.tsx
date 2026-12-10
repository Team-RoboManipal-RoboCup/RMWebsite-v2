"use client";

import React, { useEffect } from "react";

import TeamCategory from "@/components/Team/TeamCategory";
import useActiveTeamYear from "@/lib/hooks/useActiveTeamYear";
import useMembers from "@/lib/hooks/useMembers";
import { TeamMember } from "@/lib/models";

function CurrentTeamData(): React.ReactElement {
	const members = useMembers();
	const activeYear = useActiveTeamYear();
	const [currentTeamMembers, setCurrentTeamMembers] = React.useState<TeamMember[]>([]);

	useEffect(() => {
		if (activeYear === undefined) return;
		const yearMembers = members[String(activeYear)];
		setCurrentTeamMembers(Array.isArray(yearMembers) ? yearMembers : []);
	}, [members, activeYear]);

	return (
		<div className="relative z-0 mx-auto h-full w-full max-w-7xl px-4 py-10 sm:px-16 sm:py-16">
			<div className="mt-16 flex min-h-screen w-full flex-col items-center justify-center">
				{currentTeamMembers.length > 0 && <TeamCategory details={currentTeamMembers} />}
			</div>
		</div>
	);
}

export default CurrentTeamData;
