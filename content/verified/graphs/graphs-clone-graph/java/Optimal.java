import java.io.*;
import java.util.*;

public class Optimal {
    static int[] normRow(int[] row, int n) {
        TreeSet<Integer> s = new TreeSet<>();
        for (int v : row) s.add(((v % n) + n) % n);
        int[] out = new int[s.size()]; int i = 0; for (int v : s) out[i++] = v; return out;
    }
    static int[][] solve(int[][] raw) {
        int n = raw.length;
        int[][] adj = new int[n][];
        for (int i = 0; i < n; i++) adj[i] = normRow(raw[i], n);
        Map<Integer, List<Integer>> clones = new HashMap<>();
        for (int s = 0; s < n; s++) {
            if (clones.containsKey(s)) continue;
            clones.put(s, new ArrayList<>());
            Queue<Integer> q = new ArrayDeque<>();
            q.offer(s);
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : adj[u]) {
                    if (!clones.containsKey(v)) { clones.put(v, new ArrayList<>()); q.offer(v); }
                    clones.get(u).add(v);
                }
            }
        }
        int[][] out = new int[n][];
        for (int i = 0; i < n; i++) {
            List<Integer> nb = clones.get(i);
            Collections.sort(nb);
            out[i] = new int[nb.size()];
            for (int k = 0; k < nb.size(); k++) out[i][k] = nb.get(k);
        }
        return out;
    }
    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }
    static int[][] matrix(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0][0];
        String[] rows = s.split("\\|", -1);
        int[][] m = new int[rows.length][];
        for (int i = 0; i < rows.length; i++) m[i] = ints(rows[i]);
        return m;
    }
    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }
    static String formatMatrix(int[][] m) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m.length; i++) { if (i > 0) sb.append('|'); sb.append(format(m[i])); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(formatMatrix(solve(matrix(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
