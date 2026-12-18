import java.io.*;
import java.util.*;

public class Brute {
    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static boolean connected(int[][] edges, int upto, int a, int c) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < 5; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < upto; i++) { adj.get(edges[i][0]).add(edges[i][1]); adj.get(edges[i][1]).add(edges[i][0]); }
        boolean[] seen = new boolean[5];
        seen[a] = true;
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.add(a);
        while (!q.isEmpty()) {
            int v = q.poll();
            for (int w : adj.get(v)) if (!seen[w]) { seen[w] = true; q.add(w); }
        }
        return seen[c];
    }

    static int[] solve(int[][] edges) {
        for (int i = 0; i < edges.length; i++)
            if (connected(edges, i, edges[i][0], edges[i][1])) return new int[]{edges[i][0], edges[i][1]};
        return new int[0];
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(format(solve(matrix(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
