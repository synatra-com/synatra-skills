# Cleaning up workspace tags

Discover the current operations and exact input schemas in
[operations.generated.md](operations.generated.md). Confirm the intended workspace
from the connection's granted workspaces; a staging connection does not establish
access to a production workspace.

List the catalogue before proposing a cleanup. Follow every continuation while
`hasMore` is true, even when a page is empty. Include archived definitions when
checking the result of an earlier cleanup. Use stable tag IDs from the catalogue;
never infer an ID from a name.

Agree the exact selected tag with the user before archiving it. Archive one tag
per request and follow the normal approval challenge if one is returned. A grant
does not replace the user's authorization for the selected cleanup set.

Archiving preserves existing record associations and historical name resolution;
it removes the tag from active selection. Repeating an archive is safe. A tag
receiving an in-progress merge cannot be archived until that merge finishes.
Restore and its existing collision rules remain in the app's tag manager.

The catalogue deliberately has no usage total. The app's tag manager can inspect
paginated usage visible to the current person. A zero visible result is not proof
that nobody else uses the tag; do not select obsolete tags on that basis alone.
