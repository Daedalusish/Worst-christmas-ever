# Each agent gets a slot: a git worktree in slots/NAME on branch agent/NAME,
# running in its own dev container. It shares this repo's .git, so its commits
# land here straight away.
#
#   make agent name=NAME    create the slot and start it
#   make remove name=NAME   delete the slot and its container (the branch is kept)

# The two printf lines make git's pointer files relative, so they resolve
# both here and in the container.
agent:
	@test -n "$(name)" || { echo "usage: make agent name=NAME"; exit 1; }
	git worktree add -b agent/$(name) slots/$(name)
	printf 'gitdir: ../../.git/worktrees/$(name)\n' > slots/$(name)/.git
	printf '../../../slots/$(name)/.git\n' > .git/worktrees/$(name)/gitdir
	devpod up ./slots/$(name)

remove:
	@test -n "$(name)" || { echo "usage: make remove name=NAME"; exit 1; }
	devpod delete $(name)
	git worktree remove --force slots/$(name)

.PHONY: agent remove
