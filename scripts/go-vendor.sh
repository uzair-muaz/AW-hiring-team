#!/bin/bash
# Next compiles Go routes with GOPROXY=off and -mod=readonly.
# Drop that mode flag and use the vendored modules when we are inside this repo.
root=/home/uzair/Projects/hiring-agency
go="$root/.tools/go/bin/go"
cmd=$1
shift

dir=$PWD
while [ "$dir" != "/" ] && [ ! -f "$dir/go.mod" ]; do
  dir=$(dirname "$dir")
done

case "$cmd" in
  build|test|list|run)
    if [ -f "$dir/go.mod" ] && [ -d "$dir/vendor" ]; then
      set -- -mod=vendor "$@"
      filtered=
      skip=0
      for arg in "$@"; do
        if [ "$skip" -eq 1 ]; then
          skip=0
          continue
        fi
        case "$arg" in
          -mod=*)
            continue
            ;;
          -mod)
            skip=1
            continue
            ;;
        esac
        filtered="$filtered $(printf '%q' "$arg")"
      done
      # The first -mod=vendor was added above and then skipped by the filter.
      # Put a single one back immediately after the subcommand.
      eval "set -- $filtered"
      exec "$go" "$cmd" -mod=vendor "$@"
    fi
    ;;
esac

exec "$go" "$cmd" "$@"
