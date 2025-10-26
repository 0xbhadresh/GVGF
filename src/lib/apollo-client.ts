import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

// The Graph endpoint for GVGF subgraph
const GRAPHQL_ENDPOINT = 'https://api.studio.thegraph.com/query/71916/gvgf/version/latest';

const httpLink = createHttpLink({
  uri: GRAPHQL_ENDPOINT,
});

// Optional: Add authentication context if needed
const authLink = setContext((_, { headers }) => {
  return {
    headers: {
      ...headers,
      // Add any required headers here
    }
  };
});

// Create Apollo Client instance
export const apolloClient = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache({
    typePolicies: {
      Guarantee: {
        fields: {
          // Cache policy for guarantee data
          principal: {
            read(existing) {
              return existing;
            }
          },
          status: {
            read(existing) {
              return existing;
            }
          }
        }
      }
    }
  }),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
      fetchPolicy: 'cache-and-network',
    },
    query: {
      errorPolicy: 'all',
      fetchPolicy: 'cache-first',
    },
  },
});

export default apolloClient;
