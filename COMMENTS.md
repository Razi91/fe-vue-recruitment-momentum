
## Summary
There is still a lot of room for improvement, but the main goals were achieved:
* Create separate pages for teams list and details views

  Created `index.vue` and `[teamId].vue` pages

* Implement a Pinia store for teams and migrate the data to it

  Done, `teamStore.ts` contains the store logic, stuff specific to the views (like sorting for presentation) stays in the views

* Create a Nuxt layout for both pages

  Created `default.vue` layout, both pages have the same layout

* Decompose repeated chunks of code into components

  Split a few components like SvgIcon, some table headers, `MatchResultDots`, `MatchResultTable` and a few other.

* Add functionality to record new match results (teams may have an unequal number of matches played)

  Added button to add new match result in the page header


## About using Pinia
App.vue wasn't utilizing the declarative nature of Vue.js, data were chaotically updated and modified in-place.

I fixed it moving teams (and matches) to pinia store and computed properties. 
Instead of calculating everything in fetch and forcing to recalculating it whenever something is changed,
Pinia became the "single source of truth" which calculates everything on the fly.

`teams`, what previously was final result of `fetch` and after editing a match, now is a getter (computed property)
which won't be unnecessarily recalculated, when not needed.

This reduced completely the necessity of manually triggering recalculations within the rest of the code: 
    just get reactive data through `computed`.

I was considering writing the pinia module with Setup Function, which helps hiding inner implementation details, 
keep private data, expose only readonly values.

## About modals
There are many ways to implement them. I've been working in a project, 
where they were triggered by specific route, like `/tasks/new`, which I don't find elegant...
We could also open them programmatically without changing the route, which added much more complexity.
The one I was the most proud of was one using hash in the URL, like `/tasks#{"modals":[["task", "new"],["task",3]]}`.
It allowed opening multiple modals at once.
Dialogs were standarized, so the component displaying modals knows which modals to display by the name and provided 
additional parameters to dialog components.

Here I choose just simply putting components on the page, which HTML are rendered when there is something to edit/create.
For editing teams, there is a field in store that keeps team to edit.

For matches, the store keeps ID of the match, or 0 for creating new.

Clearing those fields closes the modal.

Anyway, that way it's much easier to open them from any place in the app, and thanks to declarative nature of Vue.js,
everything will be updated automatically and delivered to the components.

## Splitting code and Tailwind
There are a lot of components that could be defined separately, like table headers. It would be a lot of work to do so.
The current approach makes it hard to maintain the style, especially with hardcoded colors inside HTML code instead of using classes or modern CSS variables.


## Other changes
* `"favoriteTeamId"` was stored in a const value, to prevent typos. Also `localStorage` isn't available in SSR,
  so it had to be dealt with using `import.meta.client`. 
  
  I would write a more sophisticated solution, wrapping it in a composable, but I didn't want to spend too much time on that.

* sorting teams: there were two separate sorting functions, one was comparing only points, while the other was building much more complex logic. 

  I used the more complex one, since it looks more detailed and made more sense.

* Separated logic to smaller functions, separated from store and reactive data, for easier testing.

* There is only one loading that would require showing a spinner. The other one, `isLoadingMatches` is used to wrap
  synchronous code, so it won't be ever shown.

  It would be a better idea to store the amount of tasks that are being processed to decide whether to show the spinner or not.

* Moving modals to "global scope" made it easier to use, but the notification about updating data was locally in details view only
    
    I used pinia store to keep the information about that, but with more time I would build around it event bus to notify
    about such events. It's more clean and leaves room for further improvements.